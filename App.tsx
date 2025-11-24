import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Upload, X, ArrowRight, Camera, Sparkles, AlertCircle, Download, FileJson } from 'lucide-react';
import { analyzeClothingItem, generateOutfitVisualization, generateTryOnImage } from './services/geminiService';
import { AnalysisResult, AppState, OutfitOption, User, HistoryItem } from './types';
import { saveRecommendation, getUserHistory, submitFeedback, exportFineTuningDataset } from './services/dbService';

import { ChatInterface } from './components/ChatInterface';
import { ThinkingIndicator } from './components/ThinkingIndicator';
import { TryOnModal } from './components/TryOnModal';
import { StyleProfileModal } from './components/StyleProfileModal';
import { AuthModal } from './components/AuthModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { OutfitCard } from './components/OutfitCard';
import { LandingPage } from './components/LandingPage';

const App: React.FC = () => {
  const [view, setView] = useState<'LANDING' | 'APP'>('LANDING');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});

  // Auth & Data State
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  
  // Modal States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isStyleProfileOpen, setIsStyleProfileOpen] = useState(false);
  const [isTryOnModalOpen, setIsTryOnModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Feature Data
  const [userStyleProfile, setUserStyleProfile] = useState<string>("");
  const [selectedOutfitForTryOn, setSelectedOutfitForTryOn] = useState<OutfitOption | null>(null);
  const [userModelImage, setUserModelImage] = useState<string | null>(null);
  const [isTryOnGenerating, setIsTryOnGenerating] = useState(false);
  const [tryOnResultImage, setTryOnResultImage] = useState<string | null>(null);

  // Check for persisted user on load (Basic session persistence)
  useEffect(() => {
    // In a real app, you'd check a token in localStorage or cookie
    // For this demo, we'll start logged out to show the feature
  }, []);

  // Fetch history when user logs in or history drawer opens
  useEffect(() => {
    if (user && isHistoryOpen) {
      setIsHistoryLoading(true);
      getUserHistory(user.id)
        .then(setHistory)
        .catch(console.error)
        .finally(() => setIsHistoryLoading(false));
    }
  }, [user, isHistoryOpen]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setAppState(AppState.IDLE); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUserModelUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserModelImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    if (!uploadedImage) return;

    setAppState(AppState.ANALYZING);
    setLoadingStep(userStyleProfile ? 'Consulting your style profile...' : 'Analyzing fabric & style...');

    try {
      // Step 1: Text Analysis
      const result = await analyzeClothingItem(uploadedImage.split(',')[1], userStyleProfile);
      setAnalysisResult(result);
      
      // Step 2: Save to DB if logged in
      if (user) {
        const historyItem = await saveRecommendation(user.id, uploadedImage, result);
        setCurrentHistoryId(historyItem.id);
        // Refresh history in background
        getUserHistory(user.id).then(setHistory);
      } else {
        setCurrentHistoryId(null); // Guest mode can't save feedback effectively in this demo structure
      }

      // Step 3: Generate Images
      setLoadingStep('Visualizing your looks...');
      
      const imagePromises = result.outfits.map(async (outfit) => {
        try {
            const imgData = await generateOutfitVisualization(outfit.visualPrompt);
            return { title: outfit.title, imgData };
        } catch (e) {
            console.error(e);
            return { title: outfit.title, imgData: null };
        }
      });

      const images = await Promise.all(imagePromises);
      const imageMap: Record<string, string> = {};
      images.forEach(img => {
          if (img.imgData) imageMap[img.title] = img.imgData;
      });
      
      setGeneratedImages(imageMap);
      setAppState(AppState.RESULTS);

    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
    }
  };

  const openTryOnModal = (outfit: OutfitOption) => {
    setSelectedOutfitForTryOn(outfit);
    setTryOnResultImage(null); 
    setIsTryOnModalOpen(true);
  };

  const handleGenerateTryOn = async () => {
    if (!userModelImage || !selectedOutfitForTryOn || !uploadedImage) return;

    setIsTryOnGenerating(true);
    try {
      const userImgBase64 = userModelImage.split(',')[1];
      const itemImgBase64 = uploadedImage.split(',')[1];
      
      const resultImg = await generateTryOnImage(
        userImgBase64,
        itemImgBase64,
        selectedOutfitForTryOn.description
      );
      setTryOnResultImage(resultImg);
    } catch (error) {
      console.error("Try on generation error", error);
    } finally {
      setIsTryOnGenerating(false);
    }
  };

  const handleFeedback = async (index: number, rating: 'like' | 'dislike', comment?: string) => {
    if (!currentHistoryId) {
        // Handle guest feedback? For now, alert them they need to be logged in to save feedback persistently
        if (!user) alert("Please sign in to save feedback.");
        return;
    }
    
    try {
        await submitFeedback(currentHistoryId, index, rating, comment);
        // We could enable a toast notification here
    } catch (error) {
        console.error("Failed to submit feedback", error);
    }
  };

  const handleDownloadDataset = async () => {
    try {
        const dataset = await exportFineTuningDataset();
        
        // Convert to JSONL format (one JSON object per line)
        // This format is preferred for platforms like Unsloth, OpenAI Fine-tuning, etc.
        const jsonlString = dataset.map(entry => JSON.stringify(entry)).join('\n');
        
        const blob = new Blob([jsonlString], { type: "application/x-ndjson" }); // NDJSON or plain text
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vogue_ai_dataset_${Date.now()}.jsonl`; // .jsonl extension
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Export failed", error);
        alert("Failed to download dataset");
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setAnalysisResult(null);
    setAppState(AppState.IDLE);
    setGeneratedImages({});
    setTryOnResultImage(null);
    setCurrentHistoryId(null);
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    // Load their profile/history immediately?
    getUserHistory(loggedInUser.id).then(setHistory);
  };

  const handleLogout = () => {
    setUser(null);
    setHistory([]);
    setUserStyleProfile("");
    handleReset();
    setView('LANDING'); // Optional: Go back to landing on logout?
  };

  const handleUpdateStyleProfile = (newProfile: string) => {
    setUserStyleProfile(newProfile);
    setIsStyleProfileOpen(true); // Open modal to show/edit the new profile
  };

  return (
    <Layout 
      user={user}
      onToggleChat={() => setIsChatOpen(true)}
      onOpenStyleProfile={() => setIsStyleProfileOpen(true)}
      onOpenHistory={() => setIsHistoryOpen(true)}
      onLoginClick={() => setIsAuthModalOpen(true)}
      onLogoutClick={handleLogout}
    >
      {view === 'LANDING' ? (
        <LandingPage onGetStarted={() => setView('APP')} />
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 animate-fade-in">
          
          {/* HERO SECTION (App Mode) */}
          {appState === AppState.IDLE && !uploadedImage && (
            <div className="min-h-[80vh] flex flex-col items-center justify-center text-center space-y-8 animate-fade-in">
              <div className="space-y-4 max-w-2xl">
                <h1 className="font-serif text-5xl md:text-7xl text-vogue-black leading-tight">
                  What should I wear with <span className="italic text-gray-500">this</span>?
                </h1>
                <p className="text-gray-600 text-lg md:text-xl font-light">
                  {user 
                    ? `Welcome back, ${user.name.split(' ')[0]}. Ready to style your next piece?`
                    : "Upload a difficult piece. Get 3 complete, runway-ready looks instantly."
                  }
                </p>
                
                {userStyleProfile && (
                   <div className="bg-vogue-gold/10 text-vogue-black px-4 py-2 rounded-full text-sm inline-block border border-vogue-gold/30 animate-fade-in">
                      ✨ Personal Style Context Active
                   </div>
                )}
              </div>

              <div className="w-full max-w-md">
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all group">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                       <Camera className="w-8 h-8 text-gray-500" />
                    </div>
                    <p className="mb-2 text-sm text-gray-500 font-medium">Click to upload or drag and drop</p>
                    <p className="text-xs text-gray-400">JPG, PNG (Max 5MB)</p>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                </label>
              </div>
              
              {!user && (
                  <p className="text-sm text-gray-400">
                      <button onClick={() => setIsAuthModalOpen(true)} className="underline hover:text-black">Sign in</button> to save your outfits and build a style profile.
                  </p>
              )}
            </div>
          )}

          {/* PREVIEW & ANALYZE */}
          {uploadedImage && appState === AppState.IDLE && (
            <div className="flex flex-col items-center pt-12 space-y-8 animate-fade-in">
               <div className="relative group">
                  <img 
                    src={uploadedImage} 
                    alt="Uploaded" 
                    className="max-h-96 rounded-lg shadow-2xl object-cover"
                  />
                  <button 
                    onClick={handleReset}
                    className="absolute -top-4 -right-4 bg-white rounded-full p-2 shadow-lg hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X size={20} />
                  </button>
               </div>
               
               <button
                  onClick={startAnalysis}
                  className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-medium tracking-wide text-white transition-all duration-200 bg-vogue-black rounded-full hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-vogue-black"
               >
                  <Sparkles className="w-5 h-5 mr-2 text-vogue-gold animate-pulse" />
                  {userStyleProfile ? "Style For Me" : "Style This Piece"}
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
               </button>
            </div>
          )}

          {/* LOADING STATE */}
          {appState === AppState.ANALYZING && (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
               <ThinkingIndicator />
               <p className="mt-4 text-gray-400 font-mono text-sm">{loadingStep}</p>
            </div>
          )}

          {/* RESULTS GRID */}
          {appState === AppState.RESULTS && analysisResult && (
            <div className="space-y-16 py-12 animate-fade-in">
              
              {/* Analysis Header */}
              <div className="text-center space-y-4 max-w-3xl mx-auto">
                <h2 className="font-serif text-3xl md:text-4xl">The Analysis</h2>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  {analysisResult.itemAnalysis}
                </p>
                <div className="h-px w-24 bg-vogue-gold mx-auto my-8"></div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {analysisResult.outfits.map((outfit, idx) => (
                  <OutfitCard
                      key={idx}
                      outfit={outfit}
                      index={idx}
                      imageUrl={generatedImages[outfit.title]}
                      onTryOn={openTryOnModal}
                      onFeedback={handleFeedback}
                  />
                ))}
              </div>

              <div className="flex justify-center pt-12">
                 <button 
                   onClick={handleReset}
                   className="px-8 py-3 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors text-sm tracking-wide uppercase"
                 >
                   Style Another Item
                 </button>
              </div>
            </div>
          )}

          {/* ERROR STATE */}
          {appState === AppState.ERROR && (
             <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
                <AlertCircle className="w-12 h-12 text-red-400" />
                <h2 className="text-xl font-medium">Something went wrong</h2>
                <p className="text-gray-500">We couldn't reach the stylist engine. Please try again.</p>
                <button onClick={handleReset} className="px-6 py-2 bg-black text-white rounded-full">Try Again</button>
             </div>
          )}
          
          {/* Footer for Downloads (Developer Tools) - Only show in App View */}
          <div className="fixed bottom-4 left-4 z-40">
            <button 
               onClick={handleDownloadDataset}
               className="p-2 bg-white/80 backdrop-blur border border-gray-200 rounded-full shadow-md text-gray-400 hover:text-vogue-black hover:bg-white transition-all group"
               title="Download Training Dataset (JSONL)"
            >
                <FileJson size={16} />
            </button>
          </div>
        </div>
      )}
      
      {/* Modals & Drawers */}
      <ChatInterface 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        analysisContext={analysisResult}
        userStyleProfile={userStyleProfile}
      />

      <StyleProfileModal
        isOpen={isStyleProfileOpen}
        onClose={() => setIsStyleProfileOpen(false)}
        onSaveProfile={setUserStyleProfile}
        currentProfile={userStyleProfile}
      />

      <TryOnModal 
        isOpen={isTryOnModalOpen}
        onClose={() => setIsTryOnModalOpen(false)}
        outfit={selectedOutfitForTryOn}
        userPhoto={userModelImage}
        onUploadUserPhoto={handleUserModelUpload}
        onGenerate={handleGenerateTryOn}
        isGenerating={isTryOnGenerating}
        generatedImage={tryOnResultImage}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        isLoading={isHistoryLoading}
        onUpdateStyleProfile={handleUpdateStyleProfile}
      />
    </Layout>
  );
};

export default App;