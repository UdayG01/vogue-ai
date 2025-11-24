import { User, HistoryItem, AnalysisResult, DatasetEntry } from '../types';

// Configuration
// In a real app, this would be process.env.REACT_APP_API_URL
const API_BASE_URL = 'http://localhost:3000/api';

const DELAY = 500;
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ==========================================
// FALLBACK / SIMULATION (LocalStorage)
// ==========================================

const loginUserLocal = async (email: string, password: string): Promise<User> => {
  await sleep(DELAY);
  const usersStr = localStorage.getItem('vogue_users');
  const users = usersStr ? JSON.parse(usersStr) : [];
  const user = users.find((u: any) => u.email === email && u.password === password);

  if (user) {
    const { password, ...safeUser } = user;
    return safeUser;
  }
  throw new Error('Invalid credentials (Local)');
};

const signupUserLocal = async (email: string, password: string, name: string): Promise<User> => {
  await sleep(DELAY);
  const usersStr = localStorage.getItem('vogue_users');
  const users = usersStr ? JSON.parse(usersStr) : [];

  if (users.find((u: any) => u.email === email)) {
    throw new Error('User already exists (Local)');
  }

  const newUser = {
    id: Math.random().toString(36).substr(2, 9),
    email,
    password, 
    name
  };

  users.push(newUser);
  localStorage.setItem('vogue_users', JSON.stringify(users));

  const { password: _, ...safeUser } = newUser;
  return safeUser;
};

const saveRecommendationLocal = async (userId: string, originalImage: string, analysis: AnalysisResult): Promise<HistoryItem> => {
  await sleep(DELAY);
  const newItem: HistoryItem = {
    id: Math.random().toString(36).substr(2, 9),
    userId,
    timestamp: Date.now(),
    originalImage,
    analysis
  };

  const historyStr = localStorage.getItem('vogue_history');
  const history = historyStr ? JSON.parse(historyStr) : [];
  history.push(newItem);
  localStorage.setItem('vogue_history', JSON.stringify(history));

  return newItem;
};

const getUserHistoryLocal = async (userId: string): Promise<HistoryItem[]> => {
  await sleep(DELAY);
  const historyStr = localStorage.getItem('vogue_history');
  const history: HistoryItem[] = historyStr ? JSON.parse(historyStr) : [];
  
  return history
    .filter(item => item.userId === userId)
    .sort((a, b) => b.timestamp - a.timestamp);
};

const saveFeedbackLocal = async (historyItemId: string, outfitIndex: number, rating: 'like' | 'dislike', comment?: string): Promise<boolean> => {
  await sleep(DELAY);
  const feedbackStr = localStorage.getItem('vogue_feedback');
  const feedbackList = feedbackStr ? JSON.parse(feedbackStr) : [];
  
  feedbackList.push({
    historyItemId,
    outfitIndex,
    rating,
    comment,
    timestamp: Date.now()
  });
  
  localStorage.setItem('vogue_feedback', JSON.stringify(feedbackList));
  return true;
};

const exportDatasetLocal = async (): Promise<DatasetEntry[]> => {
  await sleep(DELAY);
  const historyStr = localStorage.getItem('vogue_history');
  const feedbackStr = localStorage.getItem('vogue_feedback');
  
  const history: HistoryItem[] = historyStr ? JSON.parse(historyStr) : [];
  const feedbackList: any[] = feedbackStr ? JSON.parse(feedbackStr) : [];
  
  // Join history and feedback
  const dataset: DatasetEntry[] = [];
  
  feedbackList.forEach(fb => {
    const historyItem = history.find(h => h.id === fb.historyItemId);
    if (historyItem) {
      const outfit = historyItem.analysis.outfits[fb.outfitIndex];
      dataset.push({
        instruction: "You are an expert fashion stylist. Given an analysis of a clothing item, suggest a complete outfit.",
        input: `Item Analysis: ${historyItem.analysis.itemAnalysis}`,
        output: `Style: ${outfit.style}\nTitle: ${outfit.title}\nDescription: ${outfit.description}\nReasoning: ${outfit.reasoning}`,
        feedback_score: fb.rating === 'like' ? 1 : 0,
        feedback_comment: fb.comment || ""
      });
    }
  });
  
  return dataset;
};

// ==========================================
// HYBRID SERVICE (API with Fallback)
// ==========================================

// Helper to handle the try/catch logic for hybrid mode
async function fetchWithFallback<T>(
  apiCall: () => Promise<Response>,
  fallback: () => Promise<T>
): Promise<T> {
  try {
    const response = await apiCall();
    
    // 1. Handle Auth Failures explicitly
    if (response.status === 401 || response.status === 403) {
       const errorData = await response.json().catch(() => ({}));
       throw new Error(errorData.error || 'Authentication failed');
    }

    // 2. Handle Server Errors or Missing Endpoints (Fallback to local)
    if (!response.ok) {
        console.warn(`Backend responded with ${response.status}. Switching to offline/local mode.`);
        return fallback();
    }

    return await response.json();
  } catch (error: any) {
    if (error.message === 'Authentication failed' || error.message.includes('Invalid credentials')) {
        throw error;
    }
    console.warn(`Backend unreachable (${error.message}). Switching to offline/local mode.`);
    return fallback();
  }
}

export const loginUser = async (email: string, password: string): Promise<User> => {
  return fetchWithFallback(
    () => fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    }),
    () => loginUserLocal(email, password)
  );
};

export const signupUser = async (email: string, password: string, name: string): Promise<User> => {
  return fetchWithFallback(
    () => fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
    }),
    () => signupUserLocal(email, password, name)
  );
};

export const saveRecommendation = async (userId: string, originalImage: string, analysis: AnalysisResult): Promise<HistoryItem> => {
  return fetchWithFallback(
    () => fetch(`${API_BASE_URL}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, originalImage, analysis })
    }),
    () => saveRecommendationLocal(userId, originalImage, analysis)
  );
};

export const getUserHistory = async (userId: string): Promise<HistoryItem[]> => {
  return fetchWithFallback(
    () => fetch(`${API_BASE_URL}/history/${userId}`),
    () => getUserHistoryLocal(userId)
  );
};

export const submitFeedback = async (historyItemId: string, outfitIndex: number, rating: 'like' | 'dislike', comment?: string): Promise<boolean> => {
  const result = await fetchWithFallback(
    () => fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ historyItemId, outfitIndex, rating, comment })
    }),
    () => saveFeedbackLocal(historyItemId, outfitIndex, rating, comment)
  );
  return !!result;
};

export const exportFineTuningDataset = async (): Promise<DatasetEntry[]> => {
  return fetchWithFallback(
    () => fetch(`${API_BASE_URL}/dataset/export`),
    () => exportDatasetLocal()
  );
};
