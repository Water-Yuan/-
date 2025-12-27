export interface TranslationRecord {
  id: string;
  original: string;
  translation: string;
  timestamp: number;
}

export interface QuizItem {
  id: string;
  question: string; // The original text
  correctAnswer: string; // The translation
  userAnswer: string;
  isSubmitted: boolean;
  isCorrect?: boolean;
}

export type ViewMode = 'translate' | 'quiz';

export interface TranslationResponse {
  original: string;
  translation: string;
  detectedLanguage: string;
}