'use client';
import React, { useEffect, useState } from 'react';
import { EyeOff, AlertCircle } from 'lucide-react';
import { GazeMetrics } from '@/utils/useGazeTracking';

interface GazeTrackerProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  metrics: GazeMetrics;
  isTracking: boolean;
  error: string | null;
}

// How long the candidate must look away before the popup appears
const WARNING_DELAY_MS = 2000;

export const GazeTracker: React.FC<GazeTrackerProps> = ({
  videoRef,
  canvasRef,
  metrics,
  isTracking,
  error,
}) => {
  const [showWarning, setShowWarning] = useState(false);
  const isAway = isTracking && !metrics.isOnScreen;

  useEffect(() => {
    if (!isAway) {
      setShowWarning(false);
      return;
    }
    const timer = setTimeout(() => setShowWarning(true), WARNING_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isAway]);

  return (
    <>
      {/* Hidden but still rendered: face tracking needs a live video element */}
      <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 h-px w-px overflow-hidden opacity-0">
        <video ref={videoRef} autoPlay muted playsInline />
        <canvas ref={canvasRef} />
      </div>

      {/* Off-screen popup */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-6 z-[100] flex justify-center px-4">
        {showWarning && (
          <div className="flex items-center gap-3 rounded-2xl bg-red-600 px-5 py-3 text-white shadow-2xl">
            <EyeOff className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm font-semibold">You’re looking off screen. Look back at the interview.</p>
          </div>
        )}
      </div>

      {/* Small notice so the candidate knows the camera is in use */}
      {isTracking && (
        <div className="fixed bottom-4 right-4 z-[100] flex items-center gap-2 rounded-full bg-gray-900/80 px-3 py-1.5 text-xs text-white">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          Camera on
        </div>
      )}

      {error && (
        <div role="alert" className="fixed bottom-4 left-1/2 z-[100] flex max-w-sm -translate-x-1/2 items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 shadow-lg">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          Camera tracking failed: {error}
        </div>
      )}
    </>
  );
};