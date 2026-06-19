export interface ChatTabbedContent {
  textbook: string;
  simple: string;
  realLife: string;
  examTips: string;
  keyPoints: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string; // fallback or original content
  tabs?: ChatTabbedContent;
  isLearningSupport?: boolean;
  supportMethod?: 'story' | 'classroom' | 'visual' | 'analogy' | 'step';
  timestamp: string;
  subject?: string;
  chapter?: string;
  selectedClass?: number;
  recommendedVideos?: {
    beginner: string;
    intermediate: string;
    advanced: string;
  };
}

export interface ChatSession {
  id: string;
  className: string;
  subject: string;
  chapter: string;
  messages: Message[];
}
