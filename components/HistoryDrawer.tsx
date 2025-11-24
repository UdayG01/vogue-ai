import React, { useEffect, useState } from 'react';
import { X, Clock, Check, Sparkles, RefreshCw } from 'lucide-react';
import { HistoryItem } from '../types';
import { analyzeStyleFromHistory } from '../services/geminiService';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onUpdateStyleProfile: (profile: string) => void;
  isLoading: boolean;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onUpdateStyleProfile,
  isLoading
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // Reset selection when closed
  useEffect(() => {
    if (!isOpen) {
        // Optional: keep selection or clear. Clearing for now.
        setSelectedIds(new Set());
    }
  }, [isOpen]);

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleSynthesize = async () => {
    if (selectedIds.size === 0) return;

    setIsSynthesizing(true);
    try {
      const selectedItems = history.filter(h => selectedIds.has(h.id));
      const newProfile = await analyzeStyleFromHistory(selectedItems);
      onUpdateStyleProfile(newProfile);
      onClose(); // Close after success to show main screen
    } catch (error) {
      console.error(error);
    } finally {
      setIsSynthesizing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 left-0 w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out border-r border-gray-100 animate-slide-in-left">
      {/* Header */}
      <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
        <div>
           <h2 className="font-serif text-2xl font-bold">Your Wardrobe</h2>
           <p className="text-xs text-gray-500 mt-1">Select past looks to refine your style profile.</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-black transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-4">
        {isLoading ? (
            <div className="flex justify-center p-8 text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
                <Clock size={48} className="opacity-20" />
                <p>No history yet.</p>
            </div>
        ) : (
            history.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                    <div 
                        key={item.id}
                        onClick={() => toggleSelection(item.id)}
                        className={`bg-white rounded-xl p-4 cursor-pointer transition-all border-2 relative group hover:shadow-md ${
                            isSelected ? 'border-vogue-black ring-1 ring-vogue-black' : 'border-transparent hover:border-gray-200'
                        }`}
                    >
                        <div className="flex gap-4">
                            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                <img src={item.originalImage} alt="Uploaded Item" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-400 mb-1">
                                    {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </p>
                                <h4 className="font-serif font-bold text-sm truncate">{item.analysis.itemAnalysis.substring(0, 50)}...</h4>
                                <div className="flex gap-2 mt-2">
                                    {item.analysis.outfits.map((o, i) => (
                                        <span key={i} className="px-2 py-0.5 bg-gray-100 text-[10px] text-gray-600 rounded-md uppercase tracking-wider">
                                            {o.style}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Checkbox Indicator */}
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                isSelected ? 'bg-vogue-black border-vogue-black' : 'border-gray-300'
                            }`}>
                                {isSelected && <Check size={14} className="text-white" />}
                            </div>
                        </div>
                    </div>
                );
            })
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-4 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center mb-3 text-sm">
            <span className="text-gray-500 font-medium">{selectedIds.size} selected</span>
            {selectedIds.size > 0 && (
                <button onClick={() => setSelectedIds(new Set())} className="text-gray-400 hover:text-black">Clear</button>
            )}
        </div>
        <button 
            onClick={handleSynthesize}
            disabled={selectedIds.size === 0 || isSynthesizing}
            className="w-full py-3 bg-vogue-gold text-vogue-black rounded-lg font-bold flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-50 disabled:grayscale transition-all"
        >
            {isSynthesizing ? (
                <>
                    <RefreshCw className="animate-spin" size={18} />
                    Synthesizing Profile...
                </>
            ) : (
                <>
                    <Sparkles size={18} />
                    Use as Context for Style Profile
                </>
            )}
        </button>
      </div>
    </div>
  );
};