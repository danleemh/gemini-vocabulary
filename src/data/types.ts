
export interface IAssessmentQuestion {
  question: string;
  highlight?: string; // The part of the question to highlight
  options: string[];
  correctAnswer: string;
  lexileLevel: number;
}

export type ExerciseType = "Word-Image Match" | "Sentence Completion" | "Contextual Riddle";

export interface IExercise {
  type: ExerciseType;
  word: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface IUserProfile {
  id?: number;
  lexileLevel: number;
  contentAffinity: string[]; // e.g., ["Animals", "Space"]
  name?: string; // Optional name for personalization
}

export interface IWord {
  id?: number;
  word: string;
  definition: string;
  exampleSentence: string;
  lexileLevel: number;
  masteryStatus: 'new' | 'learning' | 'mastered';
  lastReviewed: Date;
  nextReview: Date;
  incorrectAttempts: number;
}

export interface IAnswerLog {
  id?: number;
  wordId: number;
  questionType: string; // e.g., "Word-Image Match", "Sentence Completion"
  isCorrect: boolean;
  questionShownTimestamp: number;
  userAnsweredTimestamp: number;
  responseTime: number; // in milliseconds
}
