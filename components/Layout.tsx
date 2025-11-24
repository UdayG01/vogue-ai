import React from 'react';
import { MessageCircle, Library, History, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onToggleChat: () => void;
  onOpenStyleProfile: () => void;
  onOpenHistory: () => void;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  user,
  onToggleChat, 
  onOpenStyleProfile, 
  onOpenHistory,
  onLoginClick,
  onLogoutClick
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-vogue-black">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <span className="font-serif text-2xl font-bold tracking-tighter cursor-pointer" onClick={() => window.location.reload()}>Vogue.ai</span>
            </div>
            
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <button 
                    onClick={onOpenHistory}
                    className="p-2 rounded-full text-gray-600 hover:bg-gray-100 hover:text-black transition-colors relative"
                    title="History"
                  >
                    <History className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={onOpenStyleProfile}
                    className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors border border-gray-100"
                  >
                     <Library size={16} />
                     <span>Style Profile</span>
                  </button>
                  
                  <button 
                    onClick={onToggleChat}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors relative group"
                    aria-label="Open Chat"
                  >
                    <MessageCircle className="w-5 h-5 text-gray-700 group-hover:text-black" />
                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-vogue-gold"></span>
                    </span>
                  </button>

                  <div className="h-6 w-px bg-gray-200 mx-1" />

                  <div className="flex items-center gap-2 pl-1">
                      <div className="w-8 h-8 rounded-full bg-vogue-black text-white flex items-center justify-center font-serif">
                          {user.name.charAt(0)}
                      </div>
                      <button onClick={onLogoutClick} className="text-xs text-gray-400 hover:text-black">
                          <LogOut size={16} />
                      </button>
                  </div>
                </>
              ) : (
                <button 
                  onClick={onLoginClick}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-vogue-black hover:bg-gray-800 rounded-full transition-colors shadow-md"
                >
                   <LogIn size={16} />
                   <span>Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pt-16">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-serif text-gray-500 italic">"Fashion is the armor to survive the reality of everyday life."</p>
          <p className="text-xs text-gray-400 mt-2">© 2024 Vogue.ai Styling Engine</p>
        </div>
      </footer>
    </div>
  );
};