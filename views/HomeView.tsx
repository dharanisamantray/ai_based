
import React from 'react';
import { AppView } from '../types';

interface HomeViewProps {
  onStart: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onStart }) => {
  return (
    <div className="animate-in fade-in duration-700 min-h-[calc(100vh-64px)] flex flex-col items-center px-6 pb-20 pt-16 bg-[#02040a]">
      {/* Hero Section */}
      <div className="max-w-4xl text-center mb-32">
        <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black uppercase tracking-[0.3em] mb-12 shadow-2xl shadow-cyan-500/5">
          <i className="fas fa-brain-circuit"></i>
          Human-Centric AI Auditor
        </div>
        
        <h2 className="text-7xl md:text-9xl font-black mb-10 leading-[0.85] tracking-tighter text-white">
          Think <span className="gradient-text italic">Deeper</span> <br />
          Than AI.
        </h2>
        
        <p className="text-xl md:text-2xl text-slate-400 mb-14 max-w-2xl mx-auto leading-relaxed font-medium">
          BlindSpot AI++ looks like chat, but thinks like an auditor. 
          Uncover the hidden problems AI normally misses.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <button 
            onClick={onStart}
            className="group px-12 py-6 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-2xl rounded-[35px] transition-all shadow-2xl shadow-cyan-500/30 active:scale-95 flex items-center gap-4"
          >
            Start Thinking
            <i className="fas fa-chevron-right text-base group-hover:translate-x-2 transition-transform"></i>
          </button>
        </div>
      </div>

      {/* Human-Centric Philosophy Section - 1:1 Reference Match */}
      <section className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center mb-40 px-4">
        
        {/* Left: The Visual "Logo" Area */}
        <div className="relative w-full aspect-square max-w-[550px] mx-auto lg:mx-0">
          {/* Main Border Container */}
          <div className="absolute inset-0 rounded-[60px] border-[2px] border-blue-500/40 bg-transparent"></div>
          
          {/* CRITICAL THINKING Badge */}
          <div className="absolute top-12 -left-4 bg-[#0a0f1c] border border-cyan-500/40 px-5 py-2.5 rounded shadow-[0_4px_24px_rgba(0,0,0,0.8)] z-20">
            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest whitespace-nowrap">CRITICAL THINKING</span>
          </div>

          {/* ETHICAL AWARENESS Badge */}
          <div className="absolute bottom-16 -right-6 bg-[#0a0f1c] border border-indigo-500/30 px-6 py-3.5 rounded-xl z-20 shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest whitespace-nowrap">ETHICAL AWARENESS</span>
          </div>

          {/* Center Brain Graphic */}
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Brain Outline SVG */}
            <div className="w-1/2 h-1/2 flex items-center justify-center relative">
               <svg className="w-full h-full text-blue-500/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 3v18" />
                <path d="M12 7c-1.5 0-3 1-3 3s1.5 3 3 3" />
                <path d="M12 11c1.5 0 3 1 3 3s-1.5 3-3 3" />
              </svg>
              
              {/* White Plus Badge */}
              <div className="absolute top-[20%] right-[-10%] w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(255,255,255,0.4)] z-30 border border-slate-100 transform hover:scale-110 transition-transform cursor-pointer">
                 <i className="fas fa-plus text-slate-900 text-sm font-black"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Right: The "Matter" (Content) */}
        <div className="flex flex-col space-y-12">
          <h3 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tight leading-[0.85] text-left">
            THE HUMAN-CENTRIC <br />
            PHILOSOPHY
          </h3>

          <div className="space-y-8">
            <PhilosophyItem 
              text="AI does not decide. Humans remain the final decision-makers." 
            />
            <PhilosophyItem 
              text="AI does not generate final answers; it questions your logic." 
            />
            <PhilosophyItem 
              text="Reveals unspoken assumptions and hidden risks in real-time." 
            />
          </div>

          {/* Quote Block */}
          <div className="pt-2 border-l-[4px] border-cyan-400 pl-8">
            <p className="text-2xl text-slate-300 font-medium italic leading-relaxed">
              "This is not artificial intelligence replacing humans — this is intelligence amplifying humans."
            </p>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
        <QuickCard icon="fa-magnifying-glass-chart" label="Logic Auditor" color="text-cyan-400" />
        <QuickCard icon="fa-shield-halved" label="Risk Analyst" color="text-indigo-400" />
        <QuickCard icon="fa-seedling" label="Growth Mentor" color="text-emerald-400" />
      </div>
    </div>
  );
};

const PhilosophyItem = ({ text }: { text: string }) => (
  <div className="flex items-start gap-5 group">
    <div className="w-8 h-8 rounded-full bg-transparent border border-cyan-500/60 flex items-center justify-center shrink-0 mt-0.5">
      <i className="fas fa-check text-[11px] text-cyan-400"></i>
    </div>
    <p className="text-xl text-slate-400 font-medium leading-snug group-hover:text-white transition-colors">
      {text}
    </p>
  </div>
);

const QuickCard = ({ icon, label, color }: { icon: string, label: string, color: string }) => (
  <div className="glass-card p-8 rounded-[40px] border-white/5 flex items-center gap-5 group hover:border-cyan-500/30 transition-all cursor-default">
    <div className={`w-14 h-14 rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center ${color} text-2xl shadow-xl transition-transform group-hover:scale-110`}>
      <i className={`fas ${icon}`}></i>
    </div>
    <span className="text-lg font-black text-white uppercase tracking-tighter">{label}</span>
  </div>
);
