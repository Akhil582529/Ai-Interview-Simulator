'use client';
import { useState, useCallback, useRef, useEffect } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────
export interface GazeMetrics {
  totalTime: number;           // seconds
  onScreenTime: number;        // seconds
  offScreenTime: number;       // seconds
  lookAwayCount: number;       // number of times looked away
  blinkCount: number;
  attentionScore: number;      // 0–100
  headPose: 'center' | 'left' | 'right' | 'up' | 'down';
  isOnScreen: boolean;
}

export interface GazeSnapshot {
  timestamp: number;
  isOnScreen: boolean;
  headPose: string;
}

interface UseGazeTrackingReturn {
  isTracking: boolean;
  metrics: GazeMetrics;
  snapshots: GazeSnapshot[];
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  startTracking: () => Promise<void>;
  stopTracking: () => void;
  resetMetrics: () => void;
  error: string | null;
}

const defaultMetrics = (): GazeMetrics => ({
  totalTime: 0,
  onScreenTime: 0,
  offScreenTime: 0,
  lookAwayCount: 0,
  blinkCount: 0,
  attentionScore: 100,
  headPose: 'center',
  isOnScreen: true,
});

// ── MediaPipe landmark indices ────────────────────────────────────────────────
const LEFT_EYE  = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE = [362, 385, 387, 263, 373, 380];
const NOSE_TIP  = 1;
const FOREHEAD  = 10;
const CHIN      = 152;
const LEFT_EAR  = 234;
const RIGHT_EAR = 454;

// ── Tuning ───────────────────────────────────────────────────────────────────
const CALIBRATION_FRAMES = 30;   // first frames define "looking straight"
const SIDE_THRESHOLD     = 0.12;
const VERTICAL_THRESHOLD = 0.08; // lower = stricter up/down detection

function earValue(landmarks: any[], indices: number[]): number {
  const p = (i: number) => landmarks[i];
  const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y);
  const vertical1 = dist(p(indices[1]), p(indices[5]));
  const vertical2 = dist(p(indices[2]), p(indices[4]));
  const horizontal = dist(p(indices[0]), p(indices[3]));
  return (vertical1 + vertical2) / (2 * horizontal);
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export const useGazeTracking = (): UseGazeTrackingReturn => {
  const [isTracking, setIsTracking] = useState(false);
  const [metrics, setMetrics]       = useState<GazeMetrics>(defaultMetrics());
  const [snapshots, setSnapshots]   = useState<GazeSnapshot[]>([]);
  const [error, setError]           = useState<string | null>(null);

  const videoRef  = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const sessionRef       = useRef(0);
  const streamRef        = useRef<MediaStream | null>(null);
  const animFrameRef     = useRef<number>(0);
  const faceMeshRef      = useRef<any>(null);
  const startTimeRef     = useRef(0);
  const lastTickRef      = useRef(0);
  const onScreenRef      = useRef(true);
  const lookAwayRef      = useRef(0);
  const blinkRef         = useRef(0);
  const onScreenTimeRef  = useRef(0);
  const offScreenTimeRef = useRef(0);
  const wasBlinkingRef   = useRef(false);
  const calibrationRef   = useRef<number[]>([]);
  const snapshotListRef  = useRef<GazeSnapshot[]>([]);

  const loadMediaPipe = useCallback((): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).FaceMesh) {
        resolve((window as any).FaceMesh);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js';
      script.crossOrigin = 'anonymous';
      script.onload = () => {
        if ((window as any).FaceMesh) resolve((window as any).FaceMesh);
        else reject(new Error('FaceMesh not found after script load'));
      };
      script.onerror = () => reject(new Error('Failed to load MediaPipe FaceMesh'));
      document.head.appendChild(script);
    });
  }, []);

  function calcScore(): number {
    const total = onScreenTimeRef.current + offScreenTimeRef.current;
    if (total === 0) return 100;
    const base = (onScreenTimeRef.current / total) * 100;
    const penalty = Math.min(lookAwayRef.current * 2, 20);
    return Math.max(0, Math.round(base - penalty));
  }

  const analyseResults = useCallback((results: any, now: number) => {
    const delta = lastTickRef.current ? (now - lastTickRef.current) / 1000 : 0;
    lastTickRef.current = now;
    const elapsed = (now - startTimeRef.current) / 1000;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx && videoRef.current) {
      canvas.width  = videoRef.current.videoWidth  || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    const lm = results.multiFaceLandmarks?.[0];
    let pose: GazeMetrics['headPose'] = 'center';
    let isOnScreen = false; // no face means off screen

    if (lm) {
      const nose = lm[NOSE_TIP];
      const lEar = lm[LEFT_EAR];
      const rEar = lm[RIGHT_EAR];

      const faceWidth = Math.abs(lEar.x - rEar.x);
      const horizontalOffset = (nose.x - (lEar.x + rEar.x) / 2) / faceWidth;

      // Relative to face height, so sitting closer or further doesn't matter
      const chin = lm[CHIN];
      const verticalRatio = (chin.y - nose.y) / (chin.y - lm[FOREHEAD].y);

      const samples = calibrationRef.current;
      if (samples.length < CALIBRATION_FRAMES) samples.push(verticalRatio);
      const baseline = samples.reduce((a, b) => a + b, 0) / samples.length;
      const verticalShift = verticalRatio - baseline;

      if (horizontalOffset < -SIDE_THRESHOLD)        pose = 'left';
      else if (horizontalOffset > SIDE_THRESHOLD)    pose = 'right';
      else if (verticalShift > VERTICAL_THRESHOLD)   pose = 'up';
      else if (verticalShift < -VERTICAL_THRESHOLD)  pose = 'down';

      isOnScreen = pose === 'center' || pose === 'up';

      const avgEAR = (earValue(lm, LEFT_EYE) + earValue(lm, RIGHT_EYE)) / 2;
      if (avgEAR < 0.2 && !wasBlinkingRef.current) {
        blinkRef.current += 1;
        wasBlinkingRef.current = true;
      } else if (avgEAR >= 0.2) {
        wasBlinkingRef.current = false;
      }
    }

    if (!isOnScreen && onScreenRef.current) lookAwayRef.current += 1;
    onScreenRef.current = isOnScreen;

    if (isOnScreen) onScreenTimeRef.current += delta;
    else offScreenTimeRef.current += delta;

    // Snapshot every 2 s
    const lastSnap = snapshotListRef.current.at(-1);
    if (!lastSnap || now - lastSnap.timestamp >= 2000) {
      snapshotListRef.current = [...snapshotListRef.current, { timestamp: now, isOnScreen, headPose: pose }];
      setSnapshots(snapshotListRef.current);
    }

    setMetrics({
      totalTime:      elapsed,
      onScreenTime:   onScreenTimeRef.current,
      offScreenTime:  offScreenTimeRef.current,
      lookAwayCount:  lookAwayRef.current,
      blinkCount:     blinkRef.current,
      attentionScore: calcScore(),
      headPose:       pose,
      isOnScreen,
    });
  }, []);

  const stopTracking = useCallback(() => {
    sessionRef.current += 1; // cancels a start that is still in progress
    cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    faceMeshRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsTracking(false);
  }, []);

  const startTracking = useCallback(async () => {
    const session = ++sessionRef.current;
    try {
      setError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      if (session !== sessionRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const FaceMesh = await loadMediaPipe();
      if (session !== sessionRef.current) return;

      const faceMesh = new FaceMesh({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      });
      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      faceMesh.onResults((results: any) => {
        if (session === sessionRef.current) analyseResults(results, Date.now());
      });
      faceMeshRef.current = faceMesh;

      startTimeRef.current     = Date.now();
      lastTickRef.current      = 0;
      onScreenRef.current      = true;
      lookAwayRef.current      = 0;
      blinkRef.current         = 0;
      onScreenTimeRef.current  = 0;
      offScreenTimeRef.current = 0;
      calibrationRef.current   = [];
      snapshotListRef.current  = [];

      setIsTracking(true);

      const processFrame = async () => {
        if (videoRef.current && faceMeshRef.current && videoRef.current.readyState >= 2) {
          await faceMeshRef.current.send({ image: videoRef.current });
        }
        if (session === sessionRef.current) {
          animFrameRef.current = requestAnimationFrame(processFrame);
        }
      };
      animFrameRef.current = requestAnimationFrame(processFrame);
    } catch (err) {
      console.error('Gaze tracking error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start gaze tracking');
    }
  }, [loadMediaPipe, analyseResults]);

  const resetMetrics = useCallback(() => {
    setMetrics(defaultMetrics());
    setSnapshots([]);
    snapshotListRef.current = [];
  }, []);

  useEffect(() => () => stopTracking(), [stopTracking]);

  return {
    isTracking,
    metrics,
    snapshots,
    videoRef,
    canvasRef,
    startTracking,
    stopTracking,
    resetMetrics,
    error,
  };
};