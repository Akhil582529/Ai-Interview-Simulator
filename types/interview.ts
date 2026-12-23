export type QuestionType = 'technical' | 'behavioural' | 'hybrid';
export type Difficulty = 'auto' | 'easy' | 'medium' | 'hard';

export interface Interview {
  id: string;
  role: string;
  experience: string;
  skills: string;
  questions: string[];
  createdAt: Date;
  jobDescription?: string;
  questionType?: QuestionType;
  difficulty?: Difficulty;
}

export interface InterviewSession {
  interviewId: string;
  currentQuestionIndex: number;
  answers: string[];
  feedback?: string;
  isCompleted: boolean;
}