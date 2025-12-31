import React, { useState } from 'react';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthViewProps {
  onAuthSuccess: (user: User) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await authService.loginWithGoogle();
      onAuthSuccess(user);
    } catch (e) {
      setError("Google Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const user = await authService.loginWithEmail(email);
      onAuthSuccess(user);
    } catch (e) {
      setError("Email verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    const user = authService.loginAsGuest();
    onAuthSuccess(user);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <div className="glass max-w-md w-full p-10 rounded-[40px] shadow-2xl border-t-4 border-cyan-500 animate-in zoom-in duration-500">
        <div className="text-center mb-10">
          <div className="w-20 h-20 brain-logo-box rounded-3xl shadow-2xl shadow-blue-900/20 mx-auto mb-6">
            <i className="fas fa-brain brain-logo-icon text-4xl"></i>
          </div>
          <h2 className="text-3xl font-black mb-2 tracking-tighter uppercase">Join BlindSpot</h2>
          <p className="text-slate-400 font-medium">Strengthen your reasoning responsibly.</p>
        </div>

        <div className="space-y-4">
          {!showEmailInput ? (
            <>
              <button 
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full py-4 bg-white hover:bg-slate-100 text-slate-900 font-black rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl"
              >
                {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fab fa-google text-xl text-rose-500"></i>}
                Continue with Google
              </button>

              <button 
                onClick={() => setShowEmailInput(true)}
                className="w-full py-4 glass hover:bg-white/5 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 border border-white/10"
              >
                <i className="fas fa-envelope text-slate-400"></i>
                Continue with Email
              </button>
            </>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-4 animate-in slide-in-from-top duration-300">
              <div className="relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email" 
                  autoFocus
                  className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl text-sm focus:border-cyan-500/50 outline-none transition-all text-white"
                />
              </div>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setShowEmailInput(false)}
                  className="px-6 py-4 glass text-slate-400 font-bold rounded-2xl border border-white/5"
                >
                  Back
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-4 bg-cyan-500 text-slate-900 font-black rounded-2xl shadow-xl active:scale-95 transition-all"
                >
                  {loading ? <i className="fas fa-spinner fa-spin"></i> : "Verify Email"}
                </button>
              </div>
            </form>
          )}

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
            <div className="relative flex justify-center text-[10px] uppercase font-black text-slate-600 tracking-widest"><span className="bg-[#1e293b] px-4">OR</span></div>
          </div>

          <button 
            onClick={handleGuestLogin}
            disabled={loading}
            className="w-full py-4 glass hover:bg-white/5 text-slate-300 font-bold rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 border border-white/5 opacity-80 hover:opacity-100"
          >
            <i className="fas fa-user-secret"></i>
            Continue as Guest
          </button>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-bold text-center">
            {error}
          </div>
        )}

        <div className="mt-10 p-6 bg-slate-950/50 rounded-3xl border border-white/5">
          <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase tracking-tighter text-center italic">
            "BlindSpot AI++ respects your intent. Use guest mode for instant insights, or sign in for continuity and collaboration."
          </p>
        </div>
      </div>
    </div>
  );
};