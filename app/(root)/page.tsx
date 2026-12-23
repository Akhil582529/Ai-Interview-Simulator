"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Upload,
  FileText,
  Briefcase,
  ArrowRight,
  Loader2,
  CheckCircle,
  AlertCircle,
  Sparkles,
  BookOpen,
  Phone,
  Target,
  TrendingUp,
  Eye,
} from "lucide-react";
import { Segmented } from "@/components/Segmented";
import { FadeIn } from "@/components/FadeIn";
import { QuestionType, Difficulty } from "@/types/interview";
import { APP_NAME } from "@/constants/site";

const EXPERIENCE_OPTIONS = [
  'Fresher (0-1 years)',
  '1-3 years',
  '3-5 years',
  '5+ years',
];

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const inputClass =
  "w-full rounded-xl border-2 border-gray-200 bg-white p-3 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-indigo-500 focus:outline-none";

const STEPS = [
  {
    title: "Tell us the role",
    text: "Type a role, or upload your resume and let AI suggest ones that fit. Paste a job description for sharper questions.",
  },
  {
    title: "Take the interview",
    text: "Answer by typing, speaking, or in a live voice conversation with an AI interviewer.",
  },
  {
    title: "Review your feedback",
    text: "See what you did well, what to fix and tips for next time. Every report is saved to your history.",
  },
];

const FEATURES = [
  {
    icon: Target,
    title: "Tailored to the job",
    text: "Questions come from the role and the job description you give, not a generic list.",
  },
  {
    icon: Phone,
    title: "Voice interviews",
    text: "Talk to an AI interviewer that asks your questions out loud and listens to your answers.",
  },
  {
    icon: TrendingUp,
    title: "Feedback on every answer",
    text: "A score, a per-question breakdown, strengths, improvements and practical tips.",
  },
  {
    icon: Eye,
    title: "Attention report",
    text: "Optional webcam check of eye contact and focus. The camera analysis runs in your browser.",
  },
];

interface AnalysisResult {
  success: boolean;
  job_titles?: string[];
  roles?: { title: string; reason: string }[];
  extracted_skills?: string[];
  experience_level?: string;
}

const HomePage = () => {
  // Resume (optional)
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [resumeError, setResumeError] = useState('');

  // Interview setup
  const [role, setRole] = useState('');
  const [experience, setExperience] = useState(EXPERIENCE_OPTIONS[0]);
  const [skills, setSkills] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [questionType, setQuestionType] = useState<QuestionType>('hybrid');
  const [difficulty, setDifficulty] = useState<Difficulty>('auto');
  const [questionCount, setQuestionCount] = useState(8);
  const [formError, setFormError] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (uploadedFile) {
      const validTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
      ];
      if (!validTypes.includes(uploadedFile.type)) {
        setResumeError('Please upload a PDF, DOCX, or TXT file');
        setFile(null);
      } else if (uploadedFile.size > MAX_FILE_BYTES) {
        setResumeError('The file is too large. Please upload one under 5 MB.');
        setFile(null);
      } else {
        setFile(uploadedFile);
        setResumeError('');
        setAnalysisResult(null);
      }
    }
  };

  const analyzeResume = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setResumeError('');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json().catch(() => ({}));

      if (result.success) {
        setAnalysisResult(result);

        // Pre-fill from the resume (the user can still edit everything)
        if (result.extracted_skills?.length && !skills.trim()) {
          setSkills(result.extracted_skills.slice(0, 15).join(', '));
        }
        if (result.experience_level && EXPERIENCE_OPTIONS.includes(result.experience_level)) {
          setExperience(result.experience_level);
        }
        if (!role.trim() && result.job_titles?.length) {
          setRole(result.job_titles[0]);
        }
      } else {
        setResumeError(result.error || 'Failed to analyze resume. You can still type a role below.');
      }
    } catch (err) {
      setResumeError('Resume analysis is unavailable right now. You can still type a role below.');
      console.error('Resume analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startInterview = () => {
    if (!role.trim()) {
      setFormError('Enter a job role, or pick one of the suggestions.');
      return;
    }

    setIsStarting(true);
    setFormError('');

    try {
      const interviewData = {
        role: role.trim(),
        experience,
        skills: skills.trim(),
        jobDescription: jobDescription.trim(),
        questionType,
        difficulty,
        questionCount,
        isRecommended: true, // the role alone is enough to generate questions
        autoCreate: true,
      };

      localStorage.setItem('pendingInterview', JSON.stringify(interviewData));
      window.location.href = '/interview?autoCreate=true';
    } catch (err) {
      setFormError('Failed to start interview. Please try again.');
      console.error('Interview creation error:', err);
      setIsStarting(false);
    }
  };

  // Use the richer roles (with reasons) when available, otherwise just the titles
  const suggestedRoles =
    analysisResult?.roles && analysisResult.roles.length > 0
      ? analysisResult.roles
      : (analysisResult?.job_titles ?? []).map((t) => ({ title: t, reason: '' }));

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-white text-gray-900">
      {/* Soft background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden">
        <div className="absolute -top-28 left-1/2 h-[440px] w-[860px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-200/60 via-purple-200/60 to-pink-200/50 blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-2 shadow-sm">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold">{APP_NAME}</span>
          </Link>
          <Link href="/interview">
            <Button className="rounded-xl bg-gray-900 font-semibold text-white hover:bg-gray-800">
              <BookOpen className="mr-2 h-4 w-4" />
              My interviews
            </Button>
          </Link>
        </div>
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="px-4 pb-16 pt-16 md:pb-24 md:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-1.5 text-sm font-medium text-indigo-700 shadow-sm">
                <Sparkles className="h-4 w-4" />
                AI mock interviews for the role you actually want
              </div>
            </FadeIn>
            <FadeIn delay={100}>
              <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
                Practise the interview
                <span className="block bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  before it counts.
                </span>
              </h1>
            </FadeIn>
            <FadeIn delay={200}>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 md:text-xl">
                Get questions based on the exact job you want, answer by voice or text, and get clear feedback on every answer. Then try again and compare with your past scores.
              </p>
            </FadeIn>
            <FadeIn delay={300}>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  onClick={() => scrollTo('setup')}
                  className="h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl"
                >
                  Start practising
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  onClick={() => scrollTo('how')}
                  variant="ghost"
                  className="h-12 rounded-xl px-6 text-base font-semibold text-gray-700 hover:bg-gray-100"
                >
                  See how it works
                </Button>
              </div>
            </FadeIn>
            <FadeIn delay={400}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-500">
                {['Questions from the real job description', 'Voice interviews', 'Feedback on every answer'].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    {t}
                  </span>
                ))}
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── How it works ── */}
        <section id="how" className="scroll-mt-24 px-4 pb-20">
          <div className="mx-auto max-w-5xl">
            <FadeIn>
              <h2 className="text-center text-3xl font-bold tracking-tight">How it works</h2>
              <p className="mt-2 text-center text-gray-600">Three steps, about two minutes to set up.</p>
            </FadeIn>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <FadeIn key={s.title} delay={i * 120}>
                  <div className="h-full rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                    <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                      {i + 1}
                    </div>
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">{s.text}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── Setup ── */}
        <section id="setup" className="scroll-mt-24 px-4 pb-20">
          <div className="mx-auto max-w-3xl space-y-6">
            <FadeIn>
              <h2 className="text-center text-3xl font-bold tracking-tight">Set up your interview</h2>
              <p className="mt-2 text-center text-gray-600">
                Add a resume if you like, then tell us what you are practising for.
              </p>
            </FadeIn>

            {/* Step 1: Resume (optional) */}
            <FadeIn>
              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-gray-200/50 md:p-8">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">1</div>
                  <h3 className="text-xl font-bold">Upload your resume</h3>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">Optional</span>
                </div>
                <p className="mb-4 text-sm text-gray-600">
                  We suggest roles that fit your skills and fill in your experience level. Prefer to skip it? Go straight to step 2.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <label
                    htmlFor="resume-upload"
                    className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-indigo-200 p-4 transition-all hover:border-indigo-400 hover:bg-indigo-50/50"
                  >
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      accept=".pdf,.docx,.txt"
                      className="hidden"
                      id="resume-upload"
                    />
                    <Upload className="h-5 w-5 flex-shrink-0 text-indigo-600" />
                    <span className="truncate text-sm font-medium text-gray-800">
                      {file ? file.name : 'Choose a PDF, DOCX or TXT file (max 5 MB)'}
                    </span>
                  </label>
                  <Button
                    onClick={analyzeResume}
                    disabled={!file || isAnalyzing}
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-6 font-semibold text-white hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analysing...
                      </>
                    ) : (
                      <>
                        <Briefcase className="mr-2 h-4 w-4" />
                        Suggest roles
                      </>
                    )}
                  </Button>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  Your resume is analysed by an AI service. We don't save it.
                </p>

                {resumeError && (
                  <div className="mt-4 flex items-center rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">
                    <AlertCircle className="mr-2 h-4 w-4 flex-shrink-0" />
                    <span className="text-sm font-medium">{resumeError}</span>
                  </div>
                )}

                {suggestedRoles.length > 0 && (
                  <div className="mt-5">
                    <div className="mb-3 flex items-center text-sm font-semibold text-emerald-700">
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Suggested roles. Tap one to use it:
                    </div>
                    <div className="grid gap-2">
                      {suggestedRoles.map((r, index) => (
                        <button
                          type="button"
                          key={index}
                          onClick={() => setRole(r.title)}
                          className={`rounded-xl border-2 px-4 py-3 text-left transition-all ${
                            role === r.title
                              ? 'border-indigo-600 bg-indigo-600 text-white shadow'
                              : 'border-gray-200 bg-white text-gray-800 hover:border-indigo-300'
                          }`}
                        >
                          <span className="block text-sm font-semibold">{r.title}</span>
                          {r.reason && (
                            <span className={`mt-0.5 block text-xs ${role === r.title ? 'text-indigo-100' : 'text-gray-500'}`}>
                              {r.reason}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    {analysisResult?.extracted_skills && analysisResult.extracted_skills.length > 0 && (
                      <p className="mt-3 text-xs text-gray-500">
                        {analysisResult.extracted_skills.length} skills detected and added below, and your experience level was set from your resume. You can edit both.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </FadeIn>

            {/* Step 2: Customise */}
            <FadeIn delay={100}>
              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-gray-200/50 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-sm font-bold text-purple-700">2</div>
                  <h3 className="text-xl font-bold">Customise your interview</h3>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <label htmlFor="role" className="text-sm font-semibold">Job role</label>
                    <input
                      id="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Full Stack Developer"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="jd" className="text-sm font-semibold">
                      Job description <span className="font-normal text-gray-500">(recommended)</span>
                    </label>
                    <textarea
                      id="jd"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job description and the questions will be based on it."
                      maxLength={4000}
                      className={`${inputClass} min-h-[110px]`}
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="text-sm font-semibold">Experience level</span>
                    <Segmented<string>
                      value={experience}
                      onChange={setExperience}
                      options={EXPERIENCE_OPTIONS.map((o) => ({ value: o, label: o }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="skills" className="text-sm font-semibold">
                      Key skills <span className="font-normal text-gray-500">(optional, comma separated)</span>
                    </label>
                    <input
                      id="skills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="e.g. React, Node.js, MongoDB"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <span className="text-sm font-semibold">Question type</span>
                      <Segmented<QuestionType>
                        value={questionType}
                        onChange={setQuestionType}
                        options={[
                          { value: 'hybrid', label: 'Hybrid' },
                          { value: 'technical', label: 'Technical' },
                          { value: 'behavioural', label: 'Behavioural' },
                        ]}
                      />
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm font-semibold">Number of questions</span>
                      <Segmented<number>
                        value={questionCount}
                        onChange={setQuestionCount}
                        options={[
                          { value: 5, label: '5 · Quick' },
                          { value: 8, label: '8 · Standard' },
                          { value: 10, label: '10 · Full' },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-sm font-semibold">Difficulty</span>
                    <Segmented<Difficulty>
                      value={difficulty}
                      onChange={setDifficulty}
                      options={[
                        { value: 'auto', label: 'Match my level' },
                        { value: 'easy', label: 'Easy' },
                        { value: 'medium', label: 'Medium' },
                        { value: 'hard', label: 'Hard' },
                      ]}
                    />
                  </div>

                  {formError && (
                    <div className="flex items-center rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">
                      <AlertCircle className="mr-2 h-4 w-4 flex-shrink-0" />
                      <span className="text-sm font-medium">{formError}</span>
                    </div>
                  )}

                  <Button
                    onClick={startInterview}
                    disabled={isStarting}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-6 text-base font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl disabled:opacity-70"
                  >
                    {isStarting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Creating your interview...
                      </>
                    ) : (
                      <>
                        Start interview{role.trim() ? `: ${role.trim()}` : ''}
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="px-4 pb-24">
          <div className="mx-auto max-w-5xl">
            <FadeIn>
              <h2 className="text-center text-3xl font-bold tracking-tight">What you get</h2>
            </FadeIn>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, text }, i) => (
                <FadeIn key={title} delay={(i % 2) * 120}>
                  <div className="flex h-full gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                    <div className="h-11 w-11 flex-shrink-0 rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-gray-600">{text}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-gray-50/60">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-gray-500">
          {APP_NAME} · Practise today, interview with confidence.
        </div>
      </footer>
    </div>
  );
};

export default HomePage;