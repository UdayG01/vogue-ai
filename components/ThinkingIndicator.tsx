import React from 'react';

export const ThinkingIndicator: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center space-y-6 animate-fade-in">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-vogue-black border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
           <span className="font-serif text-2xl font-bold">V</span>
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-serif">Consulting the Archives...</h3>
        <p className="text-sm text-gray-500 font-light tracking-wide uppercase">Applying Color Theory • Analyzing Fabric • Curating Pieces</p>
      </div>
    </div>
  );
};
