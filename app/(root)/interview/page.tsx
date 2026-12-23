"use client";
import { auth } from '@/firebase/client';
import { onAuthStateChanged } from 'firebase/auth';
import { saveReport, getReports, saveInterview, getInterviews, deleteInterview } from '@/services/interviewHistory';
import React, { Suspense, useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSpeechToText } from "@/utils/useSpeechToText";
import { Interview, InterviewSession, QuestionType, Difficulty } from '@/types/interview';
import { parseQuestionsFromText } from '@/utils/interviewHelpers';
import { generateInterview, generateFeedback } from '@/services/interviewService';
import { Header } from '@/components/Header';
import { InterviewList } from '@/components/InterviewList';
import { InterviewDetails } from '@/components/InterviewDetails';
import { PracticeMode } from '@/components/PracticeMode';
import { FeedbackScreen } from '@/components/FeedbackScreen';
import { LoadingScreen } from '@/components/LoadingScreen';
import { FadeIn } from '@/components/FadeIn';
import { GazeMetrics } from '@/utils/useGazeTracking';
import { StructuredFeedback } from '@/services/interviewService';
import { APP_NAME } from '@/constants/site';

const scorePill = (n: number) =>
  n >= 7
    ? 'bg-emerald-50 text-emerald-700'
    : n >= 5
    ? 'bg-amber-50 text-amber-700'
    : 'bg-rose-50 text-rose-700';

const InterviewPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAutoCreating, setIsAutoCreating] = useState(false);

  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [gazeReport, setGazeReport] = useState<GazeMetrics | null>(null);
  const [structuredFeedback, setStructuredFeedback] = useState<StructuredFeedback | null>(null);

  const [pastReports, setPastReports] = useState<any[]>([]);
  const [viewingReport, setViewingReport] = useState<any | null>(null);

  const [jobDescription, setJobDescription] = useState("");
  const [questionType, setQuestionType] = useState<QuestionType>('hybrid');
  const [difficulty, setDifficulty] = useState<Difficulty>('auto');
  const [questionCount, setQuestionCount] = useState(8);

  // Makes sure the auto-create flow only runs once (React dev mode runs effects twice)
  const autoCreateStarted = useRef(false);

  // ── Refs to avoid stale closures in transcript handler ──────────────────
  const currentAnswerRef = useRef(currentAnswer);
  const currentSessionRef = useRef(currentSession);

  useEffect(() => { currentAnswerRef.current = currentAnswer; }, [currentAnswer]);
  useEffect(() => { currentSessionRef.current = currentSession; }, [currentSession]);

  // Speech-to-text hook
  const {
    isRecording,
    isProcessing,
    transcript,
    error: speechError,
    startRecording,
    stopRecording,
    resetTranscript,
  } = useSpeechToText();

  // ── Use refs so we always read the latest answer/session ────────────────
  useEffect(() => {
    if (!transcript) return;

    const latestAnswer  = currentAnswerRef.current;
    const latestSession = currentSessionRef.current;

    const updated = latestAnswer
      ? latestAnswer + ' ' + transcript
      : transcript;

    // Update displayed answer
    setCurrentAnswer(updated);

    // Save into session answers array at the correct question index
    if (latestSession) {
      const newAnswers = [...latestSession.answers];
      newAnswers[latestSession.currentQuestionIndex] = updated;
      setCurrentSession({ ...latestSession, answers: newAnswers });
    }

    resetTranscript();
  }, [transcript]);

  useEffect(() => {
    if (searchParams.get('autoCreate') === 'true' && !autoCreateStarted.current) {
      autoCreateStarted.current = true;
      handleAutoCreateInterview();
    }
  }, [searchParams]);

  const loadReports = async (uid: string) => {
    try { setPastReports(await getReports(uid)); } catch (e) { console.error(e); }
  };

  // Load saved interviews and merge with any created during this session
  const loadInterviews = async (uid: string) => {
    try {
      const saved = await getInterviews(uid);
      setInterviews(prev => {
        const savedIds = new Set(saved.map(i => i.id));
        const unsaved = prev.filter(p => !savedIds.has(p.id));
        return [...unsaved, ...saved].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      });
    } catch (e) {
      console.error('Loading interviews failed', e);
    }
  };

  // Save a newly created interview (does not block the UI if it fails)
  const persistInterview = async (interview: Interview) => {
    try {
      if (auth.currentUser) await saveInterview(auth.currentUser.uid, interview);
    } catch (e) {
      console.error('Saving interview failed', e);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        loadReports(user.uid);
        loadInterviews(user.uid);
      } else {
        setPastReports([]);
        setInterviews([]);
      }
    });
    return () => unsub();
  }, []);

  const handleAutoCreateInterview = async () => {
    const pendingData = localStorage.getItem('pendingInterview');
    if (!pendingData) {
      router.replace('/interview');
      return;
    }

    let data: any = null;
    try {
      data = JSON.parse(pendingData);
      setIsAutoCreating(true);

      const result = await generateInterview(
        data.role,
        data.experience ?? '',
        data.skills ?? '',
        data.isRecommended,
        data.jobDescription,
        data.questionType ?? 'hybrid',
        Number(data.questionCount) || 8,
        data.difficulty ?? 'auto'
      );

      const questions = parseQuestionsFromText(result.questions);
      if (!questions.length) {
        throw new Error('The AI did not return any questions. Please try again.');
      }

      const newInterview: Interview = {
        id: Date.now().toString(),
        role: data.role,
        experience: data.experience ?? '',
        skills: data.skills ?? '',
        questions,
        createdAt: new Date(),
        jobDescription: data.jobDescription ?? '',
        questionType: data.questionType ?? 'hybrid',
        difficulty: data.difficulty ?? 'auto',
      };

      localStorage.removeItem('pendingInterview');
      setInterviews(prev => [newInterview, ...prev]);
      setSelectedInterview(newInterview);
      persistInterview(newInterview);
      startPracticeInterview(newInterview);
      router.replace('/interview');
    } catch (err) {
      console.error('Auto-create error:', err);
      localStorage.removeItem('pendingInterview');

      // Put the user's choices back in the dialog and show the real error there
      if (data) {
        setRole(data.role ?? '');
        setExperience(data.experience ?? '');
        setSkills(data.skills ?? '');
        setJobDescription(data.jobDescription ?? '');
        setQuestionType(data.questionType ?? 'hybrid');
        setDifficulty(data.difficulty ?? 'auto');
        setQuestionCount(Number(data.questionCount) || 8);
      }
      setError(err instanceof Error ? err.message : 'Failed to create the interview. Please try again.');
      setIsDialogOpen(true);
      router.replace('/interview');
    } finally {
      setIsAutoCreating(false);
    }
  };

  const handleSave = async () => {
    if (!role.trim() || (!jobDescription.trim() && (!experience.trim() || !skills.trim()))) {
      setError('Enter the role plus either a job description, or experience and skills');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await generateInterview(
        role, experience, skills, false, jobDescription, questionType, questionCount, difficulty
      );
      const questions = parseQuestionsFromText(data.questions);
      if (!questions.length) {
        throw new Error('The AI did not return any questions. Please try again.');
      }

      const newInterview: Interview = {
        id: Date.now().toString(),
        role,
        experience,
        skills,
        questions,
        createdAt: new Date(),
        jobDescription,
        questionType,
        difficulty,
      };

      setInterviews(prev => [newInterview, ...prev]);
      setSelectedInterview(newInterview);
      persistInterview(newInterview);
      setRole("");
      setExperience("");
      setSkills("");
      setJobDescription("");
      setQuestionType('hybrid');
      setDifficulty('auto');
      setQuestionCount(8);
      setIsDialogOpen(false);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const startPracticeInterview = (interview: Interview) => {
    setStructuredFeedback(null);
    setGazeReport(null);
    setCurrentSession({
      interviewId: interview.id,
      currentQuestionIndex: 0,
      answers: new Array(interview.questions.length).fill(""),
      isCompleted: false
    });
    setCurrentAnswer("");
    setSelectedInterview(interview);
  };

  const handleAnswerChange = (value: string) => {
    setCurrentAnswer(value);
    if (currentSessionRef.current) {
      const newAnswers = [...currentSessionRef.current.answers];
      newAnswers[currentSessionRef.current.currentQuestionIndex] = value;
      setCurrentSession({ ...currentSessionRef.current, answers: newAnswers });
    }
  };

  const handleMicToggle = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const goToNextQuestion = () => {
    if (!currentSession || !selectedInterview) return;
    if (currentSession.currentQuestionIndex < selectedInterview.questions.length - 1) {
      const nextIndex = currentSession.currentQuestionIndex + 1;
      setCurrentSession({ ...currentSession, currentQuestionIndex: nextIndex });
      setCurrentAnswer(currentSession.answers[nextIndex] || "");
    }
  };

  const goToPreviousQuestion = () => {
    if (!currentSession) return;
    if (currentSession.currentQuestionIndex > 0) {
      const prevIndex = currentSession.currentQuestionIndex - 1;
      setCurrentSession({ ...currentSession, currentQuestionIndex: prevIndex });
      setCurrentAnswer(currentSession.answers[prevIndex] || "");
    }
  };

  const finishInterview = async () => {
    if (!currentSession || !selectedInterview) return;

    // Use the ref to get the very latest session answers
    const latestSession = currentSessionRef.current;
    if (!latestSession) return;

    setIsGeneratingFeedback(true);
    try {
      const data = await generateFeedback(selectedInterview, latestSession.answers);
      setStructuredFeedback(data.structured);
      try {
        if (auth.currentUser) {
          await saveReport(auth.currentUser.uid, {
            interviewId: selectedInterview.id,
            role: selectedInterview.role,
            experience: selectedInterview.experience,
            skills: selectedInterview.skills,
            questions: selectedInterview.questions,
            jobDescription: selectedInterview.jobDescription ?? '',
            questionType: selectedInterview.questionType ?? 'hybrid',
            difficulty: selectedInterview.difficulty ?? 'auto',
            feedback: data.feedback,
            structured: data.structured,
            gazeReport,
          });
          loadReports(auth.currentUser.uid);
        }
      } catch (e) {
        console.error('Saving report failed', e);
      }
      setCurrentSession({
        ...latestSession,
        feedback: data.feedback,
        isCompleted: true
      });
    } catch (error) {
      setCurrentSession({
        ...latestSession,
        feedback: "Thank you for completing the interview! Unfortunately, we couldn't generate detailed feedback at this time.",
        isCompleted: true
      });
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  const exitPracticeMode = () => {
    setCurrentSession(null);
    setCurrentAnswer("");
    setGazeReport(null);
    setStructuredFeedback(null);
    if (isRecording) stopRecording();
  };

  const handleDeleteInterview = (id: string) => {
    setInterviews(prev => prev.filter(interview => interview.id !== id));
    if (selectedInterview?.id === id) setSelectedInterview(null);
    if (auth.currentUser) {
      deleteInterview(auth.currentUser.uid, id).catch(e => console.error('Deleting interview failed', e));
    }
  };

  const openCreateDialog = () => {
    setError(null);
    setIsDialogOpen(true);
  };

  // Loading screen
  if (isAutoCreating) return <LoadingScreen />;

  // Viewing a saved report
  if (viewingReport) {
    const asInterview: Interview = {
      id: viewingReport.interviewId ?? viewingReport.id,
      role: viewingReport.role,
      experience: viewingReport.experience,
      skills: viewingReport.skills,
      questions: viewingReport.questions,
      createdAt: new Date(),
      jobDescription: viewingReport.jobDescription ?? '',
      questionType: viewingReport.questionType ?? 'hybrid',
      difficulty: viewingReport.difficulty ?? 'auto',
    };
    return (
      <FeedbackScreen
        interview={asInterview}
        feedback={viewingReport.feedback ?? ''}
        structured={viewingReport.structured}
        gazeReport={viewingReport.gazeReport ?? undefined}
        onExit={() => setViewingReport(null)}
        onPracticeAgain={() => { setViewingReport(null); startPracticeInterview(asInterview); }}
      />
    );
  }

  // Practice mode
  if (currentSession && selectedInterview) {
    if (currentSession.isCompleted && currentSession.feedback) {
      return (
        <FeedbackScreen
          interview={selectedInterview}
          feedback={currentSession.feedback}
          structured={structuredFeedback ?? undefined}
          onExit={exitPracticeMode}
          onPracticeAgain={() => startPracticeInterview(selectedInterview)}
          gazeReport={gazeReport ?? undefined}
        />
      );
    }

    return (
      <PracticeMode
        interview={selectedInterview}
        session={currentSession}
        currentAnswer={currentAnswer}
        onAnswerChange={handleAnswerChange}
        onNext={goToNextQuestion}
        onPrevious={goToPreviousQuestion}
        onFinish={finishInterview}
        onExit={exitPracticeMode}
        isGeneratingFeedback={isGeneratingFeedback}
        isRecording={isRecording}
        isProcessing={isProcessing}
        speechError={speechError}
        onMicToggle={handleMicToggle}
        onGazeReport={(metrics) => setGazeReport(metrics)}
      />
    );
  }

  // Main view
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-white to-white">
      <Header
        isDialogOpen={isDialogOpen}
        onDialogChange={(open) => {
          if (open) setError(null);
          setIsDialogOpen(open);
        }}
        role={role}
        setRole={setRole}
        experience={experience}
        setExperience={setExperience}
        skills={skills}
        setSkills={setSkills}
        onSave={handleSave}
        loading={loading}
        error={error}
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
        questionType={questionType}
        setQuestionType={setQuestionType}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        questionCount={questionCount}
        setQuestionCount={setQuestionCount}
      />

      <main className="container mx-auto px-4 py-8 md:py-10">
        <FadeIn>
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">Your interviews</h2>
            <p className="mt-1 text-gray-600">
              Pick an interview to practise, or create a new one for a specific role.
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <FadeIn className="lg:col-span-1">
            <InterviewList
              interviews={interviews}
              selectedInterview={selectedInterview}
              onSelectInterview={setSelectedInterview}
              onDeleteInterview={handleDeleteInterview}
              onStartPractice={startPracticeInterview}
            />
          </FadeIn>

          <FadeIn delay={100} className="lg:col-span-2">
            <InterviewDetails
              interview={selectedInterview}
              onStartPractice={() => { if (selectedInterview) startPracticeInterview(selectedInterview); }}
              onCreateNew={openCreateDialog}
            />
          </FadeIn>
        </div>

        {pastReports.length > 0 && (
          <FadeIn>
            <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900">Past interviews</h3>
              <p className="mb-4 text-sm text-gray-600">Open any report to review your feedback.</p>
              <div className="space-y-2">
                {pastReports.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setViewingReport(r)}
                    className="flex w-full items-center justify-between rounded-xl border border-gray-200 p-4 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">{r.role}</p>
                      <p className="text-xs text-gray-500">
                        {r.createdAt?.toDate ? r.createdAt.toDate().toLocaleString() : 'Recent'}
                      </p>
                    </div>
                    {r.structured ? (
                      <span className={`rounded-full px-3 py-1 text-sm font-bold ${scorePill(r.structured.overallRating)}`}>
                        {r.structured.overallRating}/10
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </FadeIn>
        )}
      </main>

      <footer className="mt-16 border-t border-gray-100 bg-gray-50/60">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-500">
          {APP_NAME} · Practise today, interview with confidence.
        </div>
      </footer>
    </div>
  );
};

export default function Page() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <InterviewPage />
    </Suspense>
  );
}