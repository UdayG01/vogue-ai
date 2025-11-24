export interface OutfitOption {
  style: string; // Casual, Business, Night Out
  title: string;
  description: string;
  reasoning: string;
  visualPrompt: string;
  generatedImageUrl?: string;
}

export interface AnalysisResult {
  itemAnalysis: string;
  outfits: OutfitOption[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}

export interface StyleProfile {
  description: string;
  imageCount: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface HistoryItem {
  id: string;
  userId: string;
  timestamp: number;
  originalImage: string; // base64
  analysis: AnalysisResult;
}

export interface Feedback {
  historyItemId: string;
  outfitIndex: number;
  rating: 'like' | 'dislike';
  comment?: string;
  timestamp: number;
}

export interface DatasetEntry {
  instruction: string;
  input: string;
  output: string;
  feedback_score: number; // 1 for like, 0 for dislike
  feedback_comment: string;
}