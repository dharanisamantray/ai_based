
import React from 'react';
import { AppView, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, user, onLogout }) => {
  const isAuditView = currentView === AppView.AUDIT;

  return (
    <div className={`min-h-screen flex flex-col ${isAuditView ? 'h-screen overflow-hidden' : ''}`}>
      <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b border-white/5 h-16 shrink-0">
        <div 
          className="flex items-center gap-2 cursor-pointer group" 
          onClick={() => onNavigate(AppView.HOME)}
        >
          <div className="w-10 h-10 brain-logo-box rounded-lg shadow-lg shadow-blue-900/20 group-hover:scale-110 transition-transform">
            <i className="fas fa-brain brain-logo-icon text-xl"></i>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            BlindSpot <span className="text-cyan-400">AI++</span>
          </h1>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <button 
            onClick={() => onNavigate(AppView.HOME)}
            className={`text-sm font-bold uppercase tracking-widest hover:text-cyan-400 transition-colors ${currentView === AppView.HOME ? 'text-cyan-400' : 'text-slate-300'}`}
          >
            Mission
          </button>
          
          {user && (
            <>
              <button 
                onClick={() => onNavigate(AppView.AUDIT)}
                className={`text-sm font-bold uppercase tracking-widest hover:text-cyan-400 transition-colors ${currentView === AppView.AUDIT ? 'text-cyan-400' : 'text-slate-300'}`}
              >
                Engine
              </button>
              <button 
                onClick={() => onNavigate(AppView.HISTORY)}
                className={`text-sm font-bold uppercase tracking-widest hover:text-cyan-400 transition-colors ${currentView === AppView.HISTORY ? 'text-cyan-400' : 'text-slate-300'}`}
              >
                History
              </button>
            </>
          )}

          <button 
            onClick={() => onNavigate(AppView.PRO)}
            className={`text-sm font-bold uppercase tracking-widest hover:text-cyan-400 transition-colors flex items-center gap-2 ${currentView === AppView.PRO ? 'text-cyan-400' : 'text-slate-300'}`}
          >
            Pro <i className="fas fa-crown text-amber-500 text-xs"></i>
          </button>
          
          {user ? (
            <div className="flex items-center gap-4 border-l border-white/10 pl-8">
              <div className="text-right">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-tighter leading-none mb-1">
                  {user.isPro ? 'Pro Member' : user.isGuest ? 'Guest Access' : 'Verified Member'}
                </div>
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  {user.name}
                  {user.isPro && <i className="fas fa-check-circle text-cyan-400 text-[10px]"></i>}
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-400 transition-colors"
                title="Logout"
              >
                <i className="fas fa-sign-out-alt"></i>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => onNavigate(AppView.AUTH)}
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-full transition-all border border-slate-700 text-xs uppercase tracking-widest"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      <main className={`flex-grow relative ${isAuditView ? 'overflow-hidden h-[calc(100dvh-64px)]' : ''}`}>
        {children}
      </main>

      {!isAuditView && (
        <footer className="py-12 px-6 border-t border-slate-800 bg-slate-950/50">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 brain-logo-box rounded flex items-center justify-center">
                <i className="fas fa-brain brain-logo-icon text-xs"></i>
              </div>
              <span className="font-bold text-sm tracking-tight">BlindSpot AI++</span>
            </div>
            <p className="text-slate-500 text-xs">© 2024 Human-Centric Cognitive Auditing. Built with Gemini 3 Pro.</p>
            <div className="flex gap-4">
              <i className="fab fa-github text-slate-600 hover:text-white cursor-pointer transition-colors"></i>
              <i className="fab fa-twitter text-slate-600 hover:text-white cursor-pointer transition-colors"></i>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};
