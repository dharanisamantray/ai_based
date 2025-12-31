
import React, { useState } from 'react';
import { User } from '../types';

interface ProViewProps {
  user: User | null;
  onUpgrade: () => void;
}

export const ProView: React.FC<ProViewProps> = ({ user, onUpgrade }) => {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onUpgrade();
    }, 2000);
  };

  return (
    <div className="py-24 px-6 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[10px] font-black uppercase tracking-widest mb-6">
          <i className="fas fa-shield-halved"></i>
          Ethical & Private Auditing
        </div>
        <h2 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter uppercase leading-none">Pro Plan</h2>
        <p className="text-slate-400 text-xl font-medium max-w-lg mx-auto">Support responsible AI and get the best experience possible.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        <div className="space-y-8">
          <div className="glass p-10 rounded-[40px] border-white/5">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-6">
              <i className="fas fa-bolt text-xl"></i>
            </div>
            <h4 className="text-xl font-black text-white mb-2 uppercase tracking-tighter">Fast Response Speed</h4>
            <p className="text-slate-500 text-sm leading-relaxed">Priority lane for your audits. Get insights in seconds, even during peak hours.</p>
          </div>

          <div className="glass p-10 rounded-[40px] border-white/5">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6">
              <i className="fas fa-user-lock text-xl"></i>
            </div>
            <h4 className="text-xl font-black text-white mb-2 uppercase tracking-tighter">High Privacy Mode</h4>
            <p className="text-slate-500 text-sm leading-relaxed">End-to-end encrypted history. Your audits are never used for model training.</p>
          </div>
          
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest text-center italic">
            "We removed complex features to keep BlindSpot simple and accessible for everyone."
          </p>
        </div>

        <div className="glass p-12 rounded-[50px] border-amber-500/30 text-center relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl"></div>
          
          <div className="text-xs font-black text-amber-500 uppercase tracking-widest mb-4">Ethical Pricing</div>
          <div className="flex justify-center items-end gap-1 mb-10">
            <div className="text-7xl font-black">₹80</div>
            <div className="text-lg font-black text-slate-500 mb-2">/ $1 mo</div>
          </div>

          <div className="space-y-4 mb-10">
            <input className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl text-xs outline-none" placeholder="Card Number" />
            <div className="flex gap-4">
              <input className="flex-1 bg-slate-950 border border-slate-800 p-4 rounded-2xl text-xs" placeholder="MM/YY" />
              <input className="flex-1 bg-slate-950 border border-slate-800 p-4 rounded-2xl text-xs" placeholder="CVC" />
            </div>
          </div>

          <button 
            onClick={handlePay}
            disabled={processing}
            className="w-full py-6 bg-amber-500 hover:bg-amber-400 text-slate-900 font-black rounded-3xl text-xl shadow-2xl active:scale-95 transition-all mb-4"
          >
            {processing ? <i className="fas fa-spinner fa-spin"></i> : 'Upgrade Now'}
          </button>
          
          <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest">Billed Monthly • Cancel Anytime</p>
        </div>
      </div>
    </div>
  );
};
