
export interface StudyMateResponse {
  keyPoints: string[];
  shortNotes: string;
  importantTopics: string[];
  citations: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

export type QuizData = QuizQuestion[];

export interface Flashcard {
  front: string;
  back: string;
}

export type FlashcardData = Flashcard[];

export interface UserStats {
  questionsAsked: number;
  quizzesGenerated: number;
  flashcardsGenerated: number;
}

export interface HistoryItem {
  id: string;
  type: 'qa' | 'quiz' | 'flashcards';
  content: string;
  timestamp: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface PostComment {
    id: string;
    authorEmail: string;
    authorName: string;
    authorProfilePictureUrl?: string;
    content: string;
    timestamp: string;
}

export interface CommunityPost {
    id: string;
    authorEmail: string;
    authorName: string;
    authorProfilePictureUrl?: string;
    content: string;
    attachment?: {
        name: string;
        type: string;
        data: string; // Base64 encoded file
    };
    timestamp: string;
    comments: PostComment[];
}

export interface User {
  name: string;
  email: string;
  isVerified: boolean;
  profilePictureUrl?: string;
  mobile?: string;
  dob?: string;
  education?: string;
  location?: {
    city?: string;
    state?: string;
    region?: string;
  };
  stats: UserStats;
  history: HistoryItem[];
  planner: { [date: string]: PlannerTask[] };
}
