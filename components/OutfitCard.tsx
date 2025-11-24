import React, { useState } from 'react';
import { Shirt, ThumbsUp, ThumbsDown, MessageSquare, Check } from 'lucide-react';
import { OutfitOption } from '../types';

interface OutfitCardProps {
  outfit: OutfitOption;
  imageUrl?: string;
  index: number;
  onTryOn: (outfit: OutfitOption) => void;
  onFeedback: (index: number, rating: 'like' | 'dislike', comment?: string) => void;
}

export const OutfitCard: React.FC<OutfitCardProps> = ({ 
  outfit, 
  imageUrl, 
  index, 
  onTryOn, 
  onFeedback 
}) => {
  const [feedbackState, setFeedbackState] = useState<'none' | 'like' | 'dislike'>('none');
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleRate = (rating: 'like' | 'dislike') => {
    setFeedbackState(rating);
    setShowCommentInput(true);
  };

  const handleSubmitFeedback = () => {
    if (feedbackState === 'none') return;
    onFeedback(index, feedbackState, comment);
    setIsSubmitted(true);
    setShowCommentInput(false);
  };

  return (
    <div className="flex flex-col space-y-6 group">
      {/* Generated Image Card */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gray-100 shadow-lg">
        {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={outfit.title}
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
            />
        ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                <span className="text-sm">Visualizing...</span>
            </div>
        )}
        <div className="absolute top-4 left-4">
           <span className="px-3 py-1 bg-white/90 backdrop-blur text-xs font-bold tracking-widest uppercase border border-gray-200">
             {outfit.style}
           </span>
        </div>
      </div>

      {/* Text Content */}
      <div className="space-y-4">
        <div className="flex justify-between items-start">
            <h3 className="font-serif text-2xl font-bold">{outfit.title}</h3>
            <button 
                onClick={() => onTryOn(outfit)}
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-vogue-black text-white px-3 py-1.5 rounded-full hover:bg-gray-800 transition-colors"
            >
                <Shirt size={12} /> Try On
            </button>
        </div>
        
        <p className="text-gray-600 text-sm leading-relaxed border-l-2 border-vogue-gold pl-4">
          {outfit.description}
        </p>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Stylist Note</p>
          <p className="text-sm text-gray-700 italic">"{outfit.reasoning}"</p>
        </div>

        {/* Feedback Section */}
        <div className="pt-2 border-t border-gray-100">
            {!isSubmitted ? (
                <div className="flex flex-col space-y-3">
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-gray-400 font-medium uppercase">Rate this look:</span>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => handleRate('like')}
                                className={`p-2 rounded-full transition-colors ${feedbackState === 'like' ? 'bg-green-100 text-green-600' : 'hover:bg-gray-100 text-gray-400'}`}
                            >
                                <ThumbsUp size={16} />
                            </button>
                            <button 
                                onClick={() => handleRate('dislike')}
                                className={`p-2 rounded-full transition-colors ${feedbackState === 'dislike' ? 'bg-red-100 text-red-600' : 'hover:bg-gray-100 text-gray-400'}`}
                            >
                                <ThumbsDown size={16} />
                            </button>
                        </div>
                    </div>
                    
                    {showCommentInput && (
                        <div className="animate-fade-in space-y-2">
                            <textarea 
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="What did you like or dislike? (Optional)"
                                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-none focus:border-vogue-black resize-none"
                                rows={2}
                            />
                            <button 
                                onClick={handleSubmitFeedback}
                                className="text-xs font-bold bg-gray-900 text-white px-3 py-1 rounded-md hover:bg-black"
                            >
                                Submit Feedback
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-2 text-green-600 text-sm">
                    <Check size={16} />
                    <span>Feedback sent. Thank you!</span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};