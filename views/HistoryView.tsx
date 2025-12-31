
import React, { useState, useEffect } from 'react';
import { historyService } from '../services/historyService';
import { AuditHistoryEntry, User } from '../types';

interface HistoryViewProps {
  user: User;
  onSelectAudit: (audit: AuditHistoryEntry) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ user }) => {
  const [history, setHistory] = useState<AuditHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(historyService.getHistory(user.id, user.isGuest));
  }, [user]);

  if (history.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <div className="w-24 h-24 rounded-[40px] glass flex items-center justify-center border-white/5 mb-8 opacity-40">
           <i className="fas fa-history text-4xl text-slate-500"></i>
        </div>
        <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">No Cognitive Traces</h3>
        <p className="text-slate-500 max-w-xs font-medium italic text-sm">"Every breakthrough begins with an audit of the unknown. Your first trace is waiting."</p>
      </div>
    );
  }

  // Group by date for "grouping by date" requirement
  const groupedHistory = history.reduce((groups, entry) => {
    const date = new Date(entry.timestamp).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (!groups[date]) groups[date] = [];
    groups[date].push(entry);
    return groups;
  }, {} as Record<string, AuditHistoryEntry[]>);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 animate-in fade-in duration-700">
      <div className="flex justify-between items-end mb-16 border-b border-white/5 pb-10">
        <div>
          <div className="text-cyan-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Neural Records</div>
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Cognitive Trace History</h2>
          <p className="text-slate-500 text-sm font-medium mt-2">Securely encrypted repository of your reasoning audits.</p>
        </div>
        <button 
          onClick={() => { if(confirm("Permanently wipe all neural traces?")) { historyService.clearHistory(user.id, user.isGuest); setHistory([]); } }} 
          className="text-[10px] font-black uppercase text-rose-500 hover:text-rose-400 tracking-widest border border-rose-500/20 px-6 py-2.5 rounded-full transition-all bg-rose-500/5 hover:bg-rose-500/10"
        >
          Wipe Repository
        </button>
      </div>

      <div className="space-y-12">
        {Object.entries(groupedHistory).map(([date, entries]) => (
          <div key={date} className="space-y-6">
            <h3 className="text-[10px] font-black uppercase text-slate-600 tracking-[0.3em] border-l-2 border-slate-800 pl-4">{date}</h3>
            <div className="grid grid-cols-1 gap-4">
              {/* Fix: Cast 'entries' to AuditHistoryEntry[] to resolve 'unknown' type error during mapping */}
              {(entries as AuditHistoryEntry[]).map(entry => (
                <div key={entry.id} className="glass p-8 rounded-[45px] border-white/5 hover:border-cyan-500/30 transition-all group flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full opacity-30 group-hover:opacity-100 transition-opacity bg-gradient-to-b from-cyan-500 to-indigo-500"></div>
                  
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className={`w-16 h-16 rounded-[22px] flex items-center justify-center shadow-2xl border ${entry.result.complianceStatus === 'Verified' ? 'bg-green-500/10 border-green-500/20 text-green-500' : entry.result.complianceStatus === 'High Risk' ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                      <i className={`fas ${entry.result.complianceStatus === 'Verified' ? 'fa-check-double' : 'fa-biohazard'} text-2xl`}></i>
                    </div>
                    <div className="text-left flex-grow truncate">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[8px] font-black uppercase tracking-widest">{entry.domain}</span>
                        {/* Fix: Removed reference to non-existent 'roomId' property from entry to resolve type error */}
                        <span className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter">{new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <h4 className="text-white font-black text-lg truncate pr-10">"{entry.input}"</h4>
                      <p className="text-slate-500 text-[10px] font-medium mt-1 uppercase tracking-widest">Verdict: {entry.result.complianceStatus}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right hidden md:block">
                      <div className="text-[8px] font-black text-slate-600 uppercase mb-1 tracking-widest">Confidence</div>
                      <div className="text-2xl font-black text-white font-mono tracking-tighter">
                        {Math.round((Object.values(entry.result.scores) as number[]).reduce((a: number, b: number) => a + b, 0) / Object.keys(entry.result.scores).length)}%
                      </div>
                    </div>
                    <button onClick={() => alert("Restoring audit state...")} className="px-8 py-4 glass rounded-2xl border-white/10 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/5 transition-all active:scale-95 text-cyan-400">Re-Inspect</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
