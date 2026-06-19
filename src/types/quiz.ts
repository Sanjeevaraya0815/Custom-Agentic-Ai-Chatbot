export interface QuizQuestion {
  id: number;
  type: 'mcq' | 'blank' | 'short';
  questionText: string;
  options?: string[]; // for mcq
  correctAnswer: string;
  userAnswer?: string;
  isCorrect?: boolean;
  explanation: string;
  concept: string;
}

export interface QuizSession {
  id: string;
  topic: string;
  selectedClass: number;
  subject: string;
  questions: QuizQuestion[];
  isSubmitted: boolean;
  score?: number;
  weakConcepts?: string[];
  explanationNeeded?: boolean;
}
