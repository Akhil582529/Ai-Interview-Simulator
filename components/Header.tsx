import React from 'react';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Sparkles } from "lucide-react";
import { CreateInterviewDialog } from './CreateInterviewDialog';
import { QuestionType, Difficulty } from '@/types/interview';
import { APP_NAME } from '@/constants/site';

interface HeaderProps {
  isDialogOpen: boolean;
  onDialogChange: (open: boolean) => void;
  role: string;
  setRole: (role: string) => void;
  experience: string;
  setExperience: (experience: string) => void;
  skills: string;
  setSkills: (skills: string) => void;
  jobDescription: string;
  setJobDescription: (v: string) => void;
  questionType: QuestionType;
  setQuestionType: (v: QuestionType) => void;
  difficulty: Difficulty;
  setDifficulty: (v: Difficulty) => void;
  questionCount: number;
  setQuestionCount: (v: number) => void;
  onSave: () => void;
  loading: boolean;
  error: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  isDialogOpen,
  onDialogChange,
  role,
  setRole,
  experience,
  setExperience,
  skills,
  setSkills,
  jobDescription,
  setJobDescription,
  questionType,
  setQuestionType,
  difficulty,
  setDifficulty,
  questionCount,
  setQuestionCount,
  onSave,
  loading,
  error,
}) => {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-2 shadow-sm">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">{APP_NAME}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" className="font-semibold text-gray-700 hover:bg-gray-100">
              <Home className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Button>
          </Link>
          <CreateInterviewDialog
            isOpen={isDialogOpen}
            onOpenChange={onDialogChange}
            role={role}
            setRole={setRole}
            experience={experience}
            setExperience={setExperience}
            skills={skills}
            setSkills={setSkills}
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            questionType={questionType}
            setQuestionType={setQuestionType}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            questionCount={questionCount}
            setQuestionCount={setQuestionCount}
            onSave={onSave}
            loading={loading}
            error={error}
          />
        </div>
      </div>
    </header>
  );
};