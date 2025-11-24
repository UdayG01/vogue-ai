import React, { useState, useRef } from 'react';
import { X, Upload, Sparkles, Trash2, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { analyzeUserStyleImages } from '../services/geminiService';

interface StyleProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProfile: (profile: string) => void;
  currentProfile: string;
}

export const StyleProfileModal: React.FC<StyleProfileModalProps> = ({ 
  isOpen, 
  onClose, 
  onSaveProfile,
  currentProfile 
}) => {
  const [images, setImages] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [generatedProfile, setGeneratedProfile] = useState(currentProfile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages: string[] = [];
      const files = Array.from(e.target.files);
      
      let processedCount = 0;
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            // Get base64 data only
             newImages.push(reader.result.split(',')[1]);
          }
          processedCount++;
          if (processedCount === files.length) {
            setImages(prev => [...prev, ...newImages]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    
    setAnalyzing(true);
    try {
      const result = await analyzeUserStyleImages(images);
      setGeneratedProfile(result);
    } catch (error) {
      console.error(error);
      // Fallback or error handling
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = () => {
    onSaveProfile(generatedProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-4xl h-[85vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left: Image Upload Area */}
        <div className="w-full md:w-1/2 bg-gray-50 p-6 flex flex-col border-r border-gray-100">
           <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif text-2xl font-bold">Your Style DNA</h3>
              <p className="text-xs text-gray-500 font-medium bg-white px-2 py-1 rounded-md border border-gray-200">Step 1: Upload Inspiration</p>
           </div>
           
           <div className="flex-1 overflow-y-auto mb-4 pr-2">
              <div className="grid grid-cols-3 gap-2">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group shadow-sm">
                       <img src={`data:image/jpeg;base64,${img}`} alt={`Ref ${idx}`} className="w-full h-full object-cover" />
                       <button 
                         onClick={() => removeImage(idx)}
                         className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                       >
                         <Trash2 size={16} />
                       </button>
                    </div>
                  ))}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 hover:border-gray-400 transition-colors"
                  >
                     <Upload size={24} className="mb-1" />
                     <span className="text-xs">Add</span>
                  </button>
              </div>
           </div>

           <input 
             type="file" 
             ref={fileInputRef} 
             multiple 
             accept="image/*" 
             className="hidden" 
             onChange={handleImageUpload}
           />

           <button 
             onClick={handleAnalyze}
             disabled={images.length === 0 || analyzing}
             className="w-full py-3 bg-vogue-black text-white rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-all hover:bg-gray-800"
           >
              {analyzing ? (
                 <>
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   Analyzing Aesthetics...
                 </>
              ) : (
                 <>
                   <Sparkles size={16} className="text-vogue-gold" />
                   Analyze My Style
                 </>
              )}
           </button>
           <p className="text-xs text-gray-400 mt-3 text-center">Upload photos of your wardrobe or outfits you love.</p>
        </div>

        {/* Right: Text Profile */}
        <div className="w-full md:w-1/2 p-6 flex flex-col relative">
           <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black">
              <X size={24} />
           </button>
           
           <div className="mb-6 mt-2">
              <h3 className="font-serif text-2xl font-bold mb-2">Style Profile</h3>
              <p className="text-sm text-gray-500">
                This description helps Vogue.ai understand your taste. The AI generates it, but you can refine it manually or via chat.
              </p>
           </div>

           <div className="flex-1 flex flex-col">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">My Fashion Persona</label>
              <textarea 
                 value={generatedProfile}
                 onChange={(e) => setGeneratedProfile(e.target.value)}
                 placeholder="Upload images to generate your profile, or type here to describe your style (e.g., 'Minimalist with a love for earth tones and oversized silhouettes...')"
                 className="flex-1 w-full p-4 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-vogue-black/10 resize-none text-sm leading-relaxed"
              />
           </div>

           <div className="mt-6 pt-4 border-t border-gray-100">
              <button 
                onClick={handleSave}
                className="w-full py-3 bg-vogue-gold text-vogue-black rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 transition-all"
              >
                 <CheckCircle size={18} />
                 Save Profile
              </button>
           </div>
        </div>

      </div>
    </div>
  );
};