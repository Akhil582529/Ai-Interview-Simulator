import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Briefcase, Clock, Code, Lightbulb, Loader2, Target, FileText, Gauge, ListOrdered } from "lucide-react";
import { Segmented } from "@/components/Segmented";
import { QuestionType, Difficulty } from "@/types/interview";

interface CreateInterviewDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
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

const inputClass =
  "bg-white text-gray-900 border-2 border-gray-200 focus:border-indigo-500 focus:ring-indigo-500";

export const CreateInterviewDialog: React.FC<CreateInterviewDialogProps> = ({
  isOpen,
  onOpenChange,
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
  const hasJD = jobDescription.trim().length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg font-semibold">
          <Plus className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">New Interview</span>
          <span className="sm:hidden">New</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl bg-white border-gray-200 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-bold text-gray-900">
            <Target className="h-6 w-6 text-indigo-600 mr-2" />
            Create New Interview
          </DialogTitle>
        </DialogHeader>

        {error && (
          <div className="p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <div className="grid gap-6 py-2">
          {/* ── Section: what to practise ── */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">What are you practising for?</h3>

            <div className="space-y-2">
              <Label htmlFor="role" className="flex items-center text-gray-900 font-semibold">
                <Briefcase className="h-4 w-4 text-indigo-600 mr-2" />
                Job Role
              </Label>
              <Input
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Full Stack Developer"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jd" className="flex items-center text-gray-900 font-semibold">
                <FileText className="h-4 w-4 text-indigo-600 mr-2" />
                Job Description
                <span className="ml-2 text-xs font-normal text-gray-500">(recommended)</span>
              </Label>
              <Textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description. Questions will be based on it."
                className={`${inputClass} min-h-[120px]`}
                maxLength={4000}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>{hasJD ? 'Experience and skills are optional now.' : 'Without a job description, experience and skills are required.'}</span>
                <span>{jobDescription.length}/4000</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="experience" className="flex items-center text-gray-900 font-semibold">
                  <Clock className="h-4 w-4 text-indigo-600 mr-2" />
                  Experience Level {hasJD && <span className="ml-2 text-xs font-normal text-gray-500">(optional)</span>}
                </Label>
                <Input
                  id="experience"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. Fresher, 3 years"
                  className={inputClass}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="skills" className="flex items-center text-gray-900 font-semibold">
                  <Code className="h-4 w-4 text-indigo-600 mr-2" />
                  Key Skills {hasJD && <span className="ml-2 text-xs font-normal text-gray-500">(optional)</span>}
                </Label>
                <Input
                  id="skills"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. React, Node.js"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* ── Section: how the interview feels ── */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">How should it feel?</h3>

            <div className="space-y-2">
              <Label className="flex items-center text-gray-900 font-semibold">
                <Target className="h-4 w-4 text-indigo-600 mr-2" />
                Question Type
              </Label>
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
              <Label className="flex items-center text-gray-900 font-semibold">
                <Gauge className="h-4 w-4 text-indigo-600 mr-2" />
                Difficulty
              </Label>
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

            <div className="space-y-2">
              <Label className="flex items-center text-gray-900 font-semibold">
                <ListOrdered className="h-4 w-4 text-indigo-600 mr-2" />
                Number of Questions
              </Label>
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
          </section>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-200 font-semibold"
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg font-semibold"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Lightbulb className="h-4 w-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};