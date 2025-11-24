import React from 'react';
import { X, Upload, Sparkles, Camera, User } from 'lucide-react';
import { OutfitOption } from '../types';

interface TryOnModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfit: OutfitOption | null;
  userPhoto: string | null;
  onUploadUserPhoto: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generatedImage: string | null;
}

export const TryOnModal: React.FC<TryOnModalProps> = ({
  isOpen,
  onClose,
  outfit,
  userPhoto,
  onUploadUserPhoto,
  onGenerate,
  isGenerating,
  generatedImage
}) => {
  if (!isOpen || !outfit) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative bg-white w-full max-w-5xl h-[85vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-black/5 hover:bg-black/10 rounded-full transition-colors z-20 text-vogue-black"
        >
          <X size={24} />
        </button>

        {/* Left Side: Inputs */}
        <div className="w-full md:w-1/3 bg-gray-50 border-r border-gray-200 p-6 md:p-8 flex flex-col overflow-y-auto">
          <div className="mb-6">
            <h3 className="font-serif text-2xl font-bold mb-2">Virtual Fitting Room</h3>
            <p className="text-gray-500 text-sm">See how <span className="font-semibold text-vogue-black">{outfit.title}</span> looks on you.</p>
          </div>

          <div className="flex-1 space-y-8">
            {/* User Photo Upload */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">Your Photo</label>
              
              <div className="relative group">
                <div className={`w-full aspect-[3/4] rounded-lg overflow-hidden border-2 ${userPhoto ? 'border-transparent' : 'border-dashed border-gray-300'} bg-white transition-all`}>
                  {userPhoto ? (
                    <img src={userPhoto} alt="You" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      <User size={48} className="mb-2 opacity-50" />
                      <span className="text-sm font-medium">No photo uploaded</span>
                    </div>
                  )}
                  
                  {/* Overlay for upload */}
                  <label className="absolute inset-0 bg-black/0 group-hover:bg-black/10 flex items-center justify-center cursor-pointer transition-colors">
                    <input type="file" className="hidden" accept="image/*" onChange={onUploadUserPhoto} />
                    <div className={`bg-white text-vogue-black px-4 py-2 rounded-full shadow-lg font-medium text-sm flex items-center gap-2 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all ${!userPhoto ? 'opacity-100 translate-y-0' : ''}`}>
                      <Camera size={16} />
                      {userPhoto ? 'Change Photo' : 'Upload Photo'}
                    </div>
                  </label>
                </div>
                {userPhoto && (
                  <p className="text-xs text-gray-400 mt-2 text-center">For best results, use a full-body photo with good lighting.</p>
                )}
              </div>
            </div>

            {/* Generate Button */}
            <div className="pt-4">
              <button
                onClick={onGenerate}
                disabled={!userPhoto || isGenerating}
                className="w-full py-4 bg-vogue-black text-white rounded-xl font-medium tracking-wide flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors shadow-lg"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Fitting...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} className="text-vogue-gold" />
                    Try On Outfit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Result */}
        <div className="w-full md:w-2/3 bg-white p-6 md:p-8 flex flex-col items-center justify-center relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
          {generatedImage ? (
            <div className="relative w-full h-full flex items-center justify-center animate-fade-in">
              <img 
                src={generatedImage} 
                alt="Virtual Try-On Result" 
                className="max-h-full max-w-full rounded-lg shadow-2xl object-contain"
              />
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-xl border border-white/50">
                <p className="font-serif italic text-vogue-black">Looking fabulous.</p>
              </div>
            </div>
          ) : (
            <div className="text-center max-w-sm space-y-4 opacity-50">
              <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-4">
                <Sparkles size={32} className="text-gray-400" />
              </div>
              <h4 className="text-xl font-serif text-gray-400">Your look will appear here</h4>
              <p className="text-sm text-gray-400">Upload your photo and click "Try On Outfit" to see the magic happen.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
