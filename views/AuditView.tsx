
import React, { useState, useEffect, useRef } from 'react';
import { performAudit, MultimodalPart } from '../services/geminiService';
import { historyService } from '../services/historyService';
import { AuditResult, DomainType, User, ChatMessage, AuditMode, CollabSession } from '../types';

const DOMAINS: DomainType[] = ['Startup', 'Hackathon', 'Ideathon', 'AI Research', 'Policy', 'Education', 'General'];

const SAMPLE_IDEAS = [
  { label: "Startup: AI Real Estate", text: "A platform using AI to predict property value fluctuations and automate legal due diligence for first-time buyers.", domain: "Startup" },
  { label: "Hackathon: Zero-Waste App", text: "A local community app that uses computer vision to categorize waste and rewards users with crypto-tokens.", domain: "Hackathon" },
  { label: "Policy: Digital Nomad Tax", text: "A framework for a global digital nomad tax that distributes revenue based on a nomad's monthly carbon footprint.", domain: "Policy" },
  { label: "Research: Brain-Computer Privacy", text: "A technical audit of neural data privacy risks in consumer-grade EEG headsets used for focus tracking.", domain: "AI Research" },
  { label: "Education: VR History Labs", text: "Using generative AI to create interactive historical scenarios where students' choices alter recorded outcomes.", domain: "Education" }
];

const SEVERITY_COLORS = {
  critical: 'border-rose-500/30 bg-rose-500/5',
  medium: 'border-amber-500/30 bg-amber-500/5',
  low: 'border-cyan-500/30 bg-cyan-500/5'
};

const STATUS_ICONS = {
  'Verified': 'fa-circle-check text-green-400',
  'Attention Required': 'fa-circle-exclamation text-amber-400',
  'High Risk': 'fa-triangle-exclamation text-rose-500'
};

interface AuditViewProps {
  user: User | null;
  onGoPro: () => void;
}

interface Attachment {
  id: string;
  data: string;
  mimeType: string;
  previewUrl: string;
  name: string;
}

export const AuditView: React.FC<AuditViewProps> = ({ user, onGoPro }) => {
  const [feed, setFeed] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [domain, setDomain] = useState<DomainType>('General');
  const [mode, setMode] = useState<AuditMode>('General');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<CollabSession | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  
  const [newRoomName, setNewRoomName] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!session) return;
    const roomKey = `blindspot_room_${session.roomId}_feed`;
    const savedFeed = localStorage.getItem(roomKey);
    if (savedFeed) setFeed(JSON.parse(savedFeed));

    const handleSync = (e: StorageEvent) => {
      if (e.key === roomKey && e.newValue) {
        setFeed(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleSync);
    return () => window.removeEventListener('storage', handleSync);
  }, [session?.roomId]);

  useEffect(() => {
    if (session) {
      localStorage.setItem(`blindspot_room_${session.roomId}_feed`, JSON.stringify(feed));
    }
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [feed]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (event.results[event.results.length - 1].isFinal) setInput(prev => prev + transcript);
      };
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) recognitionRef.current?.stop();
    else { setIsListening(true); recognitionRef.current?.start(); }
  };

  const handleAudit = async (e?: React.FormEvent, customInput?: string) => {
    e?.preventDefault();
    if (isListening) recognitionRef.current?.stop();
    
    const finalInput = customInput || input;
    if ((!finalInput.trim() && attachments.length === 0) || loading) return;

    const userPulse: ChatMessage = {
      id: `pulse-${Date.now()}`,
      user: user?.name || 'Researcher',
      text: finalInput || "[Visual Stream]",
      timestamp: Date.now(),
      isBot: false,
      senderId: user?.id,
      attachments: attachments.map(a => ({ name: a.name, type: a.mimeType, url: a.previewUrl }))
    };

    const newFeed = [...feed, userPulse];
    setFeed(newFeed);
    const currentInput = finalInput;
    const currentAttachments = attachments.map(a => ({ inlineData: { data: a.data, mimeType: a.mimeType } }));

    setInput('');
    setAttachments([]);
    setLoading(true);

    try {
      const history = newFeed.slice(-6).map(m => ({ role: m.isBot ? 'model' : 'user', parts: [{ text: m.text }] }));
      const auditResult = await performAudit(currentInput, domain, mode, history, !!user?.isPro, currentAttachments);
      
      const botNode: ChatMessage = {
        id: `diag-${Date.now()}`,
        user: 'Neural Core',
        text: auditResult.summary,
        timestamp: Date.now(),
        isBot: true,
        auditResult
      };

      setFeed(prev => [...prev, botNode]);
      if (user) historyService.saveAudit(user.id, user.isGuest, currentInput, domain, auditResult);
    } catch (err) {
      setFeed(prev => [...prev, { id: `err-${Date.now()}`, user: 'System', text: "Audit Failed. Please try again.", timestamp: Date.now(), isBot: true }]);
    } finally {
      setLoading(false);
    }
  };

  const exportAudit = (node: ChatMessage) => {
    if (!node.auditResult) return;
    const res = node.auditResult;
    const content = `
BLINDSPOT AI++ AUDIT REPORT
==========================
Summary: ${res.summary}
Health: ${res.complianceStatus}
Domain: ${node.auditResult.blindSpots[0]?.domain || 'General'}
Date: ${new Date(node.timestamp).toLocaleString()}

SCORES
------
Clarity: ${res.scores.Clarity}%
Risk: ${res.scores.Risk}%
Ethics: ${res.scores.Ethics}%
Overall: ${res.scores.Overall}%

GOOD POINTS
-----------
${res.goodPoints.map(p => `• ${p}`).join('\n')}

BLIND SPOTS
-----------
${res.blindSpots.map((bs, i) => `
#${i+1}: ${bs.question}
- Why: ${bs.reason}
- Tip: ${bs.tip}
- Severity: ${bs.severity.toUpperCase()}
`).join('\n')}

NEXT ACTION
-----------
${res.nextAction}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BlindSpot_Audit_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const createRoom = () => {
    if (!user) return alert("Sign in required.");
    const rid = `BS-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const meta = { id: rid, name: newRoomName || 'Team Room', owner: user.email, members: [user.email] };
    localStorage.setItem(`blindspot_room_${rid}_meta`, JSON.stringify(meta));
    setSession({ roomId: rid, roomName: meta.name, activeUsers: [user], memberCount: 1 });
    setNewRoomName('');
    setIsSyncModalOpen(false);
  };

  const joinRoom = (rid: string) => {
    const ridClean = rid.trim().toUpperCase();
    const metaStr = localStorage.getItem(`blindspot_room_${ridClean}_meta`);
    if (!metaStr) return alert("Not found.");
    const meta = JSON.parse(metaStr);
    setSession({ roomId: ridClean, roomName: meta.name, activeUsers: [user!], memberCount: 2 });
    setIsSyncModalOpen(false);
  };

  const handleSampleClick = (sample: typeof SAMPLE_IDEAS[0]) => {
    setInput(sample.text);
    setDomain(sample.domain as DomainType);
  };

  return (
    <div className="flex flex-col h-full bg-[#02040a] relative">
      {/* Mini HUD Header */}
      <div className="h-12 bg-black/40 px-6 border-b border-white/5 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
           <div className={`w-1.5 h-1.5 rounded-full ${session ? 'bg-cyan-400 animate-pulse' : 'bg-slate-700'}`}></div>
           <span className="mono text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              {session ? `Node Live: ${session.roomName}` : 'Standalone Protocol'}
           </span>
        </div>
        <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
           Logic Engine v2.5+
        </div>
      </div>

      {/* Main Stream */}
      <div className="flex-grow overflow-y-auto custom-scrollbar p-6 space-y-12 pb-[320px]">
        <div className="max-w-3xl mx-auto space-y-12">
          {feed.length === 0 && (
            <div className="h-[35vh] flex flex-col items-center justify-center opacity-30 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                <i className="fas fa-brain text-3xl text-cyan-400 animate-pulse"></i>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-[0.5em] font-black text-white">Logic Core Standby</h3>
                <p className="text-[10px] text-slate-500 max-w-[250px] mt-2">I am BlindSpot AI++. Paste your idea or code, and I will find the things you missed.</p>
              </div>
            </div>
          )}

          {feed.map((node) => (
            <div key={node.id} className={`flex flex-col ${node.isBot ? 'items-start' : 'items-end'} animate-slide-up`}>
              {!node.isBot ? (
                <div className="max-w-[90%] space-y-1.5 text-right">
                  <span className="text-[8px] font-black text-slate-600 uppercase px-3 tracking-widest">{node.senderId === user?.id ? 'YOU' : node.user}</span>
                  <div className={`px-6 py-4 glass-card rounded-[28px] rounded-tr-none border-white/5 text-white shadow-xl ${node.senderId === user?.id ? 'border-cyan-500/20' : ''}`}>
                    <p className="text-sm font-medium">{node.text}</p>
                    {node.attachments?.map((a, i) => (
                      <div key={i} className="mt-4 rounded-xl overflow-hidden border border-white/10 max-w-[200px] ml-auto">
                        <img src={a.url} className="w-full h-auto" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-8">
                  {/* TOP SUMMARY CARD */}
                  <div className="glass-card p-8 rounded-[40px] border-white/10 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-600/10 flex items-center justify-center border border-cyan-500/20">
                         <i className="fas fa-brain text-cyan-400 text-xl"></i>
                      </div>
                      <div>
                        <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Audit Summary</h4>
                        <div className="flex items-center gap-2">
                           <i className={`fas ${STATUS_ICONS[node.auditResult?.complianceStatus || 'Verified']} text-sm`}></i>
                           <span className="text-xl font-black text-white italic">"{node.text}"</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-white/5">
                      {node.auditResult && Object.entries(node.auditResult.scores).map(([k, v]) => (
                        <div key={k} className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{k}</span>
                          <div className="text-2xl font-black text-white font-mono">{v as number}%</div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className={`h-full ${(v as number) > 75 ? 'bg-emerald-500' : (v as number) > 40 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${v}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* What Looks Good */}
                    {node.auditResult?.goodPoints && (
                      <div className="pt-8 space-y-4">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">🟡 What Looks Good 👍</span>
                        <div className="flex flex-wrap gap-3">
                          {node.auditResult.goodPoints.map((pt, idx) => (
                            <div key={idx} className="px-4 py-2 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-3">
                               <i className="fas fa-check-circle text-emerald-500 text-[10px]"></i>
                               <span className="text-[11px] text-emerald-100 font-medium">{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* BLIND SPOT CARDS */}
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">🔴 Blind Spots Found</span>
                    <div className="grid grid-cols-1 gap-4">
                      {node.auditResult?.blindSpots.map((bs, idx) => (
                        <div key={idx} className={`p-8 rounded-[40px] border shadow-2xl transition-all hover:scale-[1.01] ${SEVERITY_COLORS[bs.severity]}`}>
                          <div className="flex justify-between items-center mb-6">
                             <div className="flex items-center gap-3">
                                <span className={`w-3 h-3 rounded-full ${bs.severity === 'critical' ? 'bg-rose-500' : bs.severity === 'medium' ? 'bg-amber-500' : 'bg-cyan-500'}`}></span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-white">Blind Spot #{idx+1}</span>
                             </div>
                             <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[8px] font-black uppercase tracking-widest text-slate-400">
                                📌 {bs.domain}
                             </span>
                          </div>
                          
                          <div className="space-y-6">
                            <div className="space-y-1">
                               <span className="text-[9px] font-black text-slate-500 uppercase">❓ Question</span>
                               <p className="text-[17px] font-black text-white leading-tight">{bs.question}</p>
                            </div>
                            
                            <div className="space-y-1 opacity-80">
                               <span className="text-[9px] font-black text-slate-500 uppercase">⚠️ Why this matters</span>
                               <p className="text-[13px] text-slate-300 font-medium leading-relaxed">{bs.reason}</p>
                            </div>

                            <div className="pt-6 border-t border-white/10">
                               <div className="flex items-start gap-4">
                                  <div className="w-8 h-8 rounded-xl bg-cyan-600/20 flex items-center justify-center text-cyan-400 shrink-0">
                                     <i className="fas fa-lightbulb"></i>
                                  </div>
                                  <div className="space-y-1">
                                     <span className="text-[9px] font-black text-cyan-500 uppercase">💡 Simple Tip</span>
                                     <p className="text-[13px] text-white font-bold leading-relaxed italic">{bs.tip}</p>
                                  </div>
                               </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* NEXT ACTION CARD */}
                  <div className="p-8 rounded-[40px] bg-cyan-600 shadow-[0_0_40px_rgba(6,182,212,0.2)] border border-cyan-400/30 flex items-center gap-8 group">
                    <div className="w-16 h-16 rounded-[22px] bg-white text-cyan-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-all shadow-xl">
                      <i className="fas fa-arrow-right text-2xl"></i>
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">➡️ Next Action</span>
                      <p className="text-xl font-black text-white leading-tight mt-1">{node.auditResult?.nextAction}</p>
                    </div>
                  </div>

                  {/* OUTPUT ACTION BUTTONS */}
                  <div className="flex flex-wrap gap-4 pt-4">
                    <button 
                      onClick={() => handleAudit(undefined, feed[feed.length-2]?.text)}
                      className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black text-slate-300 uppercase tracking-widest hover:bg-white/10 transition-all active:scale-95 flex items-center gap-2"
                    >
                      <i className="fas fa-rotate"></i>
                      Re-Audit
                    </button>
                    <button 
                      onClick={() => exportAudit(node)}
                      className="px-6 py-3 rounded-2xl bg-cyan-600/10 border border-cyan-600/20 text-[10px] font-black text-cyan-400 uppercase tracking-widest hover:bg-cyan-600/20 transition-all active:scale-95 flex items-center gap-2"
                    >
                      <i className="fas fa-file-export"></i>
                      Export
                    </button>
                    <button 
                      onClick={() => {
                        const url = window.location.href;
                        navigator.clipboard.writeText(`Check out my BlindSpot AI++ Audit: ${node.auditResult?.summary}\n${url}`);
                        alert("Share link copied!");
                      }}
                      className="px-6 py-3 rounded-2xl bg-indigo-600/10 border border-indigo-600/20 text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:bg-indigo-600/20 transition-all active:scale-95 flex items-center gap-2"
                    >
                      <i className="fas fa-share-nodes"></i>
                      Share
                    </button>
                    <button 
                      onClick={() => alert("Image Engine Standby. Generating concept visual...")}
                      className="px-6 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[10px] font-black text-amber-500 uppercase tracking-widest hover:bg-amber-500/20 transition-all active:scale-95 flex items-center gap-2"
                    >
                      <i className="fas fa-image"></i>
                      Gen Visual
                    </button>
                  </div>

                  {/* Code Audit HUD */}
                  {node.auditResult?.codeAudit && (
                    <div className="glass-card p-6 rounded-[30px] border-emerald-500/20 bg-emerald-500/5 space-y-4">
                       <div className="flex items-center gap-3">
                          <i className="fas fa-code text-emerald-400 text-sm"></i>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">🧩 Code Improvement</span>
                       </div>
                       <div className="code-block bg-slate-950/80 border border-emerald-500/10">
                         <pre className="text-emerald-400 text-xs">{node.auditResult.codeAudit.improvedSnippet}</pre>
                       </div>
                       <div className="flex items-center gap-2">
                          <i className="fas fa-info-circle text-emerald-500 text-[10px]"></i>
                          <p className="text-[11px] text-slate-400 font-medium italic">{node.auditResult.codeAudit.explanation}</p>
                       </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          
          {loading && (
             <div className="flex flex-col items-center justify-center gap-6 py-12">
                <div className="flex gap-2">
                   {[0, 150, 300].map(d => (
                     <div key={d} className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }}></div>
                   ))}
                </div>
                <div className="text-center space-y-2">
                   <span className="text-[10px] font-black text-cyan-600 uppercase tracking-[0.6em]">Neural Engine Processing</span>
                   <p className="text-[9px] text-slate-600 uppercase font-bold">detecting hidden logic gaps...</p>
                </div>
             </div>
          )}
          <div ref={scrollRef} className="h-32" />
        </div>
      </div>

      {/* Floating Controller UI */}
      <div className="fixed bottom-0 inset-x-0 p-6 md:p-10 bg-gradient-to-t from-black via-black/95 to-transparent z-[60]">
        <div className="max-w-3xl mx-auto space-y-4">
          
          {/* Top Control Bar: Mode Toggle, Domain, and Team Sync */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Mode Switcher - High Contrast */}
            <div className="flex bg-slate-900/90 p-1.5 rounded-[22px] border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
              <button 
                onClick={() => setMode('General')}
                className={`px-8 py-2.5 rounded-[18px] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${mode === 'General' ? 'bg-cyan-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <i className="fas fa-brain-circuit"></i>
                General
              </button>
              <button 
                onClick={() => setMode('Code')}
                className={`px-8 py-2.5 rounded-[18px] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${mode === 'Code' ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <i className="fas fa-code"></i>
                Code
              </button>
            </div>

            {/* Brightened Domain Selection */}
            <div className="relative group">
              <div className="absolute -inset-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-cyan-400 rounded-2xl blur opacity-30 group-hover:opacity-60 transition-all duration-500 animate-pulse"></div>
              <div className="relative">
                <select 
                  value={domain} 
                  onChange={(e) => setDomain(e.target.value as DomainType)} 
                  className="bg-slate-950 px-6 py-3 rounded-2xl border border-white/20 text-[11px] font-black text-cyan-400 uppercase tracking-[0.2em] outline-none cursor-pointer hover:border-cyan-400 transition-all shadow-2xl min-w-[160px]"
                >
                  {DOMAINS.map(d => <option key={d} value={d} className="bg-slate-900 text-white">{d} Domain</option>)}
                </select>
              </div>
            </div>

            {/* Vibrant Team Sync Button */}
            <button 
              onClick={() => setIsSyncModalOpen(true)}
              className={`relative group px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 border shadow-2xl overflow-hidden ${session ? 'bg-cyan-500 text-white border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.5)]' : 'bg-slate-900 text-slate-300 border-white/20 hover:text-white hover:border-white/40'}`}
            >
              {session && <div className="absolute inset-0 bg-white/20 animate-pulse pointer-events-none"></div>}
              <i className={`fas ${session ? 'fa-satellite-dish animate-bounce' : 'fa-users-viewfinder'} text-sm`}></i>
              {session ? `LINKED: ${session.roomId}` : 'TEAM SYNC'}
            </button>
          </div>

          {!session && feed.length === 0 && (
            <div className="hidden sm:flex flex-wrap gap-2 justify-center py-2 opacity-60 hover:opacity-100 transition-opacity">
               {SAMPLE_IDEAS.map((sample, i) => (
                 <button 
                  key={i} 
                  onClick={() => handleSampleClick(sample)}
                  className="px-4 py-2 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-slate-500 hover:text-cyan-400 hover:bg-white/10 transition-all active:scale-95 whitespace-nowrap"
                 >
                   {sample.label}
                 </button>
               ))}
            </div>
          )}

          {/* Main Input Stream Field */}
          <form onSubmit={handleAudit} className="input-stream-container p-2.5 flex items-center gap-4 bg-[#0a0f1c]/98 border-white/10 shadow-3xl">
            <div className="flex items-center gap-2 border-r border-white/10 px-3">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="w-11 h-11 text-slate-500 hover:text-cyan-400 transition-all transform hover:scale-110" title="Attach Evidence"><i className="fas fa-plus-circle text-lg"></i></button>
              <button type="button" onClick={() => setShowCamera(true)} className="w-11 h-11 text-slate-500 hover:text-cyan-400 transition-all transform hover:scale-110" title="Camera Capture"><i className="fas fa-camera text-lg"></i></button>
              <button type="button" onClick={toggleListening} className={`w-11 h-11 transition-all rounded-full flex items-center justify-center ${isListening ? 'bg-rose-500/10 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'text-slate-500 hover:text-cyan-400'}`} title="Voice Stream"><i className={`fas ${isListening ? 'fa-waveform animate-pulse' : 'fa-microphone'} text-lg`}></i></button>
            </div>
            
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder={isListening ? "Listening to logic..." : mode === 'Code' ? "Analyze code logic gaps..." : "Explain your idea simply..."} 
              className={`flex-grow bg-transparent text-[16px] py-4 outline-none text-white font-medium ${isListening ? 'placeholder:text-rose-500/50' : 'placeholder:text-slate-700'}`} 
            />
            
            <button 
              type="submit" 
              disabled={loading} 
              className={`w-16 h-16 rounded-[24px] text-white shadow-2xl transition-all flex items-center justify-center shrink-0 active:scale-90 group ${mode === 'Code' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20' : 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-500/20'}`}
            >
              {loading ? (
                <i className="fas fa-spinner fa-spin text-xl"></i>
              ) : (
                <i className="fas fa-arrow-right text-xl group-hover:translate-x-1 transition-transform"></i>
              )}
            </button>
            <input type="file" ref={fileInputRef} className="hidden" onChange={e => {
              const f = e.target.files?.[0]; if (!f) return;
              const r = new FileReader(); 
              r.onload = ev => setAttachments(p => [...p, { id: Date.now().toString(), data: (ev.target?.result as string).split(',')[1], mimeType: f.type, previewUrl: ev.target?.result as string, name: f.name }]);
              r.readAsDataURL(f);
            }} />
          </form>

          {/* Attachment Previews */}
          {attachments.length > 0 && (
             <div className="flex gap-4 px-2 overflow-x-auto pb-2 scrollbar-hide">
               {attachments.map(a => (
                 <div key={a.id} className="relative group shrink-0 w-16 h-16 rounded-2xl border border-cyan-500/40 overflow-hidden shadow-2xl bg-slate-900 flex items-center justify-center hover:scale-105 transition-transform">
                    {a.mimeType.startsWith('image/') ? <img src={a.previewUrl} className="w-full h-full object-cover" /> : <i className="fas fa-file-code text-cyan-400 text-xl"></i>}
                    <button onClick={() => setAttachments(prev => prev.filter(at => at.id !== a.id))} className="absolute top-0 right-0 bg-rose-600 text-white text-[10px] rounded-bl-xl w-6 h-6 flex items-center justify-center hover:bg-rose-500 transition-colors shadow-lg"><i className="fas fa-times"></i></button>
                 </div>
               ))}
             </div>
          )}
        </div>
      </div>

      {/* Team Sync Modal */}
      {isSyncModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-lg">
          <div className="glass-card max-w-md w-full p-10 rounded-[50px] border-white/10 shadow-3xl animate-in zoom-in duration-300">
            <div className="text-center mb-10">
              <i className="fas fa-users-viewfinder text-cyan-400 text-4xl mb-6"></i>
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Team Node Hub</h3>
              <p className="text-slate-500 text-[10px] font-bold uppercase mt-1 tracking-widest">Synchronized Collaborative Auditing</p>
            </div>
            {!session ? (
              <div className="space-y-8">
                <div className="space-y-2">
                   <span className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-widest">New Hub</span>
                   <div className="flex gap-2">
                      <input value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="Project/Team Name" className="flex-grow bg-slate-950 border border-white/10 p-4 rounded-2xl text-sm text-white outline-none focus:border-cyan-500/50" />
                      <button onClick={createRoom} className="px-6 bg-cyan-600 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-xl">Create</button>
                   </div>
                </div>
                <div className="flex items-center gap-4 opacity-30"><div className="flex-grow border-t border-white/20"></div><span className="text-[10px] font-black text-slate-500">OR</span><div className="flex-grow border-t border-white/20"></div></div>
                <div className="space-y-2">
                   <span className="text-[10px] font-black text-slate-600 uppercase ml-1 tracking-widest">Connect Node</span>
                   <div className="flex gap-2">
                      <input value={joinRoomId} onChange={e => setJoinRoomId(e.target.value)} placeholder="Node ID" className="flex-grow bg-slate-950 border border-white/10 p-4 rounded-2xl text-sm text-white outline-none focus:border-indigo-500/50 uppercase font-mono tracking-widest" />
                      <button onClick={() => joinRoom(joinRoomId)} className="px-6 bg-indigo-600 text-white font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-xl">Join</button>
                   </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-8 rounded-[35px] bg-white/5 text-center space-y-3">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Node ID</span>
                   <div className="text-3xl font-black text-white font-mono tracking-[0.3em] bg-slate-950/50 py-5 rounded-2xl border border-white/10 shadow-inner">{session.roomId}</div>
                </div>
                <button onClick={() => { setSession(null); setFeed([]); setIsSyncModalOpen(false); }} className="w-full py-5 bg-rose-500/10 text-rose-500 font-black rounded-3xl text-[11px] uppercase tracking-widest border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all shadow-xl">Disconnect Node</button>
              </div>
            )}
            <button onClick={() => setIsSyncModalOpen(false)} className="mt-10 w-full text-[10px] font-black uppercase text-slate-600 hover:text-white transition-colors tracking-[0.4em]">Dismiss Hub</button>
          </div>
        </div>
      )}

      {/* Camera Capture Modal */}
      {showCamera && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/98 p-6 backdrop-blur-3xl">
          <div className="glass-card max-w-xl w-full rounded-[60px] overflow-hidden p-8 border-cyan-500/20 shadow-3xl relative animate-in zoom-in duration-300">
            <video ref={videoRef} autoPlay playsInline className="w-full rounded-[40px] bg-slate-950 shadow-2xl" onLoadedMetadata={() => videoRef.current?.play()} />
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex justify-between items-center mt-10 px-6">
              <button onClick={() => { setShowCamera(false); (videoRef.current?.srcObject as MediaStream)?.getTracks().forEach(t => t.stop()); }} className="px-8 py-4 rounded-2xl text-slate-500 font-bold hover:text-white transition-all text-xs uppercase tracking-widest">Dismiss</button>
              <button onClick={() => {
                if (videoRef.current && canvasRef.current) {
                  const canvas = canvasRef.current; const video = videoRef.current;
                  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
                  canvas.getContext('2d')?.drawImage(video, 0, 0);
                  const dataUrl = canvas.toDataURL('image/png');
                  setAttachments(prev => [...prev, { id: Date.now().toString(), data: dataUrl.split(',')[1], mimeType: 'image/png', previewUrl: dataUrl, name: 'trace-frame.png' }]);
                  (video.srcObject as MediaStream)?.getTracks().forEach(t => t.stop());
                  setShowCamera(false);
                }
              }} className="px-14 py-6 bg-cyan-600 text-white font-black rounded-3xl shadow-2xl shadow-cyan-500/30 hover:bg-cyan-500 transition-all uppercase text-xs tracking-widest active:scale-95">Freeze Frame</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
