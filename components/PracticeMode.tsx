import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  Pause,
  Play,
  Radio,
  Waves,
} from "lucide-react";
import { Interview, InterviewSession } from '@/types/interview';
import { useGazeTracking, GazeMetrics } from '@/utils/useGazeTracking';
import { GazeTracker } from '@/components/GazeTracker';

// ── TTS via secure server route ─────────────────────────────────────────────
async function speakViaAPI(text: string): Promise<HTMLAudioElement> {
  const response = await fetch('/api/text-to-speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate speech');
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.addEventListener('ended', () => URL.revokeObjectURL(url));
  return audio;
}

// ── Types ───────────────────────────────────────────────────────────────────
interface PracticeModeProps {
  interview: Interview;
  session: InterviewSession;
  currentAnswer: string;
  onAnswerChange: (value: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  onFinish: () => void;
  onExit: () => void;
  isGeneratingFeedback: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  speechError: string | null;
  onMicToggle: () => void;
  onGazeReport?: (metrics: GazeMetrics) => void;
}

const SCREEN =
  'fixed inset-0 z-50 bg-gradient-to-br from-indigo-950 via-purple-950 to-black text-white';

// ── Component ───────────────────────────────────────────────────────────────
export const PracticeMode: React.FC<PracticeModeProps> = ({
  interview,
  session,
  currentAnswer,
  onNext,
  onPrevious,
  onFinish,
  onExit,
  isGeneratingFeedback,
  isRecording,
  isProcessing,
  speechError,
  onMicToggle,
  onGazeReport,
}) => {
  const index = session.currentQuestionIndex;
  const total = interview.questions.length;
  const currentQuestion = interview.questions[index];
  const isLast = index === total - 1;
  const busy = isRecording || isProcessing;

  const {
    isTracking,
    metrics: gazeMetrics,
    videoRef,
    canvasRef,
    startTracking,
    stopTracking,
    error: gazeError,
  } = useGazeTracking();

  const [showReadyPopup, setShowReadyPopup] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSpeechLoading, setIsSpeechLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [finishRequested, setFinishRequested] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechRequestRef = useRef(0); // ignores audio that arrives too late

  const stopSpeaking = useCallback(() => {
    speechRequestRef.current += 1;
    audioRef.current?.pause();
    audioRef.current = null;
    setIsSpeaking(false);
    setIsPaused(false);
    setIsSpeechLoading(false);
  }, []);

  const speakQuestion = useCallback(async (text: string) => {
    stopSpeaking();
    const requestId = speechRequestRef.current;
    setIsSpeechLoading(true);
    setTtsError(null);

    try {
      const audio = await speakViaAPI(text);
      if (requestId !== speechRequestRef.current) return;
      audioRef.current = audio;
      audio.onplay = () => { setIsSpeaking(true); setIsPaused(false); setIsSpeechLoading(false); };
      audio.onended = () => { setIsSpeaking(false); audioRef.current = null; };
      audio.onerror = () => {
        setIsSpeaking(false);
        setIsSpeechLoading(false);
        setTtsError('Audio playback failed.');
      };
      await audio.play();
    } catch (err) {
      if (requestId !== speechRequestRef.current) return;
      setIsSpeechLoading(false);
      setIsSpeaking(false);
      setTtsError(err instanceof Error ? err.message : 'Failed to speak question');
    }
  }, [stopSpeaking]);

  const togglePause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
      setIsSpeaking(false);
      setIsPaused(true);
    }
  };

  // Read each question aloud once the interview starts
  useEffect(() => {
    if (!showReadyPopup && currentQuestion) speakQuestion(currentQuestion);
    return () => stopSpeaking();
  }, [showReadyPopup, index, currentQuestion, speakQuestion, stopSpeaking]);

  // Leave browser fullscreen when this screen closes
  useEffect(() => () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  // Runs after the parent has stored the gaze report, so it gets saved too
  useEffect(() => {
    if (!finishRequested) return;
    setFinishRequested(false);
    onFinish();
  }, [finishRequested, onFinish]);

  const handleStart = () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    setShowReadyPopup(false);
    startTracking();
  };

  const handleFinish = () => {
    stopSpeaking();
    stopTracking();
    onGazeReport?.(gazeMetrics);
    setFinishRequested(true);
  };

  // ── Ready screen ───────────────────────────────────────────────────────
  if (showReadyPopup) {
    return (
      <div className={`${SCREEN} overflow-y-auto`}>
        <div className="flex min-h-full items-center justify-center p-6">
          <div className="w-full max-w-lg text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-2xl shadow-purple-500/40">
              <Radio className="h-10 w-10" />
            </div>
            <h1 className="mb-3 text-4xl font-bold">Ready for your interview?</h1>
            <p className="mb-8 text-purple-200/80">
              {interview.role}, {total} questions
            </p>
            <ul className="mb-8 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-left text-sm text-purple-100/80">
              <li>🎧 Put on headphones for the best experience.</li>
              <li>🎙️ Speak clearly. Your answers are recorded through the mic.</li>
              <li>📷 Your camera tracks whether you’re looking at the screen.</li>
            </ul>
            <div className="flex justify-center gap-3">
              <Button onClick={onExit} className="rounded-xl border border-white/10 bg-white/10 px-6 py-6 text-base text-white hover:bg-white/20">
                Cancel
              </Button>
              <Button onClick={handleStart} className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-10 py-6 text-base font-bold text-white">
                <Mic className="mr-2 h-5 w-5" />
                Start interview
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Interview screen ───────────────────────────────────────────────────
  return (
    <div className={`${SCREEN} flex flex-col`}>
      {/* Top bar */}
      <header className="border-b border-white/10 px-4 py-4 md:px-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="truncate text-lg font-bold md:text-xl">{interview.role}</h2>
          <div className="flex items-center gap-4">
            <span className="whitespace-nowrap text-sm text-purple-200/80">
              Question {index + 1} of {total}
            </span>
            <Button onClick={onExit} size="sm" className="bg-white/10 text-white hover:bg-white/20">
              Exit
            </Button>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400 transition-all duration-500"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </header>

      {/* Question and mic */}
      <main className="flex-1 overflow-y-auto px-4 md:px-10">
        <div className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center gap-8 py-8 text-center">
          <p className="text-2xl font-semibold leading-snug md:text-4xl">{currentQuestion}</p>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              size="sm"
              disabled={isSpeechLoading || busy}
              onClick={isSpeaking || isPaused ? togglePause : () => speakQuestion(currentQuestion)}
              className="rounded-full bg-white/10 px-4 text-white hover:bg-white/20"
            >
              {isSpeechLoading ? <Loader2 className="h-4 w-4 animate-spin" />
                : isSpeaking ? <><Pause className="mr-2 h-4 w-4" />Pause</>
                : isPaused ? <><Play className="mr-2 h-4 w-4" />Resume</>
                : <><Volume2 className="mr-2 h-4 w-4" />Replay question</>}
            </Button>
            {isSpeaking && (
              <span className="flex animate-pulse items-center gap-2 text-sm text-indigo-300">
                <Waves className="h-4 w-4" />
                Interviewer is speaking
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onMicToggle}
            disabled={isProcessing || isSpeaking || isSpeechLoading}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
            className={`flex h-32 w-32 items-center justify-center rounded-full shadow-2xl transition disabled:cursor-not-allowed disabled:opacity-40 ${
              isRecording
                ? 'animate-pulse bg-red-500 shadow-red-500/50'
                : 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-purple-500/50 hover:scale-105'
            }`}
          >
            {isProcessing ? <Loader2 className="h-12 w-12 animate-spin" />
              : isRecording ? <MicOff className="h-12 w-12" />
              : <Mic className="h-12 w-12" />}
          </button>

          <p className="text-purple-200/80">
            {isProcessing ? 'Processing your answer…'
              : isRecording ? 'Recording. Tap to stop.'
              : isSpeaking || isSpeechLoading ? 'Wait for the question to finish…'
              : 'Tap the mic to answer'}
          </p>

          {currentAnswer && (
            <div className="max-h-48 w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-white/5 p-5 text-left">
              <p className="mb-1 text-xs font-semibold text-indigo-300">Your answer</p>
              <p className="text-sm leading-relaxed text-purple-50">{currentAnswer}</p>
            </div>
          )}

          {(ttsError || speechError) && (
            <p role="alert" className="rounded-lg bg-red-500/15 px-4 py-3 text-sm text-red-200">
              {ttsError || speechError}
            </p>
          )}
        </div>
      </main>

      {/* Navigation */}
      <footer className="flex justify-between border-t border-white/10 px-4 py-4 md:px-10">
        <Button
          onClick={onPrevious}
          disabled={index === 0 || busy}
          className="bg-white/10 px-6 py-6 font-semibold text-white hover:bg-white/20 disabled:opacity-30"
        >
          <ArrowLeft className="mr-2 h-5 w-5" />
          Previous
        </Button>
        {isLast ? (
          <Button
            onClick={handleFinish}
            disabled={isGeneratingFeedback || finishRequested || busy}
            className="bg-emerald-600 px-6 py-6 font-semibold text-white hover:bg-emerald-500"
          >
            {isGeneratingFeedback ? (
              <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Analysing…</>
            ) : (
              <>Finish and get feedback<CheckCircle className="ml-2 h-5 w-5" /></>
            )}
          </Button>
        ) : (
          <Button
            onClick={onNext}
            disabled={busy}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-6 font-semibold text-white"
          >
            Next question
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        )}
      </footer>

      <GazeTracker
        videoRef={videoRef}
        canvasRef={canvasRef}
        metrics={gazeMetrics}
        isTracking={isTracking}
        error={gazeError}
      />
    </div>
  );
};