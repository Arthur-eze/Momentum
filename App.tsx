
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { TimeSlot, TimeEntry, AnalysisResult, Badge } from './types';
import { DEFAULT_SLOTS, CATEGORY_COLORS } from './constants';
import { analyzeTimeData } from './services/geminiService';
import Dashboard from './components/Dashboard';
import Heatmap from './components/Heatmap';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// System Icons (Solo Leveling / RPG themed)
const PlusIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>;
const TrashIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const SparkleIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
const XIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>;
const ChartIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>;
const RefreshIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>;
const BadgeIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>;
const CalendarIcon = () => <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;

interface SystemLogoProps {
  entries: TimeEntry[];
  analysis: AnalysisResult | null;
  badges: Badge[];
}

const SystemLogo: React.FC<SystemLogoProps> = ({ entries, analysis, badges }) => {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateY = (e.clientX - centerX) / 3;
    const rotateX = -(e.clientY - centerY) / 3;
    setRotation({ 
      x: Math.max(-25, Math.min(25, rotateX)), 
      y: Math.max(-25, Math.min(25, rotateY)) 
    });
  };

  const handleMouseLeave = () => setRotation({ x: 0, y: 0 });

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex items-center justify-center p-4 group cursor-crosshair"
      style={{ perspective: '1000px' }}
    >
      <div 
        className="absolute w-24 h-24 bg-[#0ea5e9]/10 rounded-full blur-2xl group-hover:bg-[#0ea5e9]/20 transition-all duration-500"
        style={{ transform: `translateZ(-20px) rotateX(${rotation.x * 0.5}deg) rotateY(${rotation.y * 0.5}deg)` }}
      />
      <div 
        className="relative w-20 h-20 transition-transform duration-200 ease-out preserve-3d"
        style={{ transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}
      >
        <div className="absolute inset-0 border border-[#0ea5e9]/20 rounded-full animate-[spin_8s_linear_infinite]" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full drop-shadow-[0_0_8px_rgba(14,165,233,0.4)]">
          <path 
            d="M50 5 L90 25 V75 L50 95 L10 75 V25 Z" 
            fill="none" 
            stroke="#0ea5e9" 
            strokeWidth="1.5" 
            strokeDasharray="10 5"
            className="animate-[pulse_4s_ease-in-out_infinite]"
          />
        </svg>
        <div className="absolute inset-2 animate-[spin_3s_linear_infinite_reverse]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#0ea5e9] rounded-full shadow-[0_0_10px_#0ea5e9]" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#0ea5e9] rounded-full shadow-[0_0_10px_#0ea5e9]" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center translate-z-10">
          <div className="w-8 h-8 bg-slate-950 rounded-lg border-2 border-[#0ea5e9] flex items-center justify-center overflow-hidden shadow-[inset_0_0_15px_rgba(14,165,233,0.5)]">
             <div className="w-2 h-2 bg-white rounded-full animate-ping opacity-75" />
             <div className="absolute w-4 h-4 bg-[#0ea5e9] rounded-sm rotate-45 animate-pulse opacity-40" />
          </div>
        </div>
      </div>
      <div className="absolute -bottom-2 flex gap-1.5">
        <div className={`w-1 h-1 rounded-full ${entries.length > 0 ? 'bg-sky-400 animate-pulse' : 'bg-slate-700'}`} />
        <div className={`w-1 h-1 rounded-full ${analysis ? 'bg-emerald-400' : 'bg-slate-700'}`} />
        <div className={`w-1 h-1 rounded-full ${badges.some(b => b.isUnlocked) ? 'bg-amber-400' : 'bg-slate-700'}`} />
      </div>
    </div>
  );
};

const ManaPulse = () => (
  <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#0ea5e9] to-transparent relative mb-12 opacity-50">
    <div className="absolute inset-0 bg-[#38bdf8] blur-sm animate-pulse"></div>
  </div>
);

const ClockDisplay = ({ timeStr, color }: { timeStr: string, color: string }) => {
  const [hours, minutes] = useMemo(() => {
    if (!timeStr) return [0, 0];
    const parts = timeStr.split(':').map(Number);
    return parts.length === 2 ? parts : [0, 0];
  }, [timeStr]);

  const hourDegrees = (hours % 12) * 30 + minutes * 0.5;
  const minuteDegrees = minutes * 6;

  return (
    <div className="relative w-32 h-32 rounded-full border-2 border-sky-400/30 bg-slate-900/50 shadow-[inset_0_0_20px_rgba(56,189,248,0.2)] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center">
        <div className="w-24 h-24 border border-sky-400 rounded-full animate-[spin_20s_linear_infinite]"></div>
      </div>
      <div className="absolute w-1 h-10 rounded-full origin-bottom z-20" style={{ backgroundColor: color, bottom: '50%', transform: `rotate(${hourDegrees}deg)` }}></div>
      <div className="absolute w-0.5 h-12 rounded-full origin-bottom z-20" style={{ backgroundColor: color, bottom: '50%', transform: `rotate(${minuteDegrees}deg)` }}></div>
    </div>
  );
};

const App: React.FC = () => {
  const analysisRef = useRef<HTMLElement>(null);
  const [slots, setSlots] = useState<TimeSlot[]>(() => {
    const saved = localStorage.getItem('chrono_slots');
    return saved ? JSON.parse(saved) : DEFAULT_SLOTS;
  });
  
  const [entries, setEntries] = useState<TimeEntry[]>(() => {
    const saved = localStorage.getItem('chrono_entries');
    return saved ? JSON.parse(saved) : [];
  });

  const [newSlotName, setNewSlotName] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() => {
    const saved = localStorage.getItem('chrono_analysis');
    return saved ? JSON.parse(saved) : null;
  });
  const [lastAnalysisTime, setLastAnalysisTime] = useState<string | null>(() => localStorage.getItem('chrono_analysis_time'));
  const [activeTab, setActiveTab] = useState<'log' | 'analytics' | 'badges'>('log');
  const [questClearedMsg, setQuestClearedMsg] = useState(false);
  const [focusedSlotId, setFocusedSlotId] = useState<string | null>(null);
  const [entryNote, setEntryNote] = useState('');
  const [entryTime, setEntryTime] = useState('');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showGraph, setShowGraph] = useState(false);

  // Advanced Rewards System logic with hidden quests
  const badges = useMemo(() => {
    const getBadge = (id: string, name: string, description: string, icon: string, rarity: Badge['rarity'], isUnlocked: boolean, isHidden: boolean = false) => ({
      id, name, description, icon, rarity, isUnlocked, isHidden
    });

    const sleepSlot = slots.find(s => s.name.toLowerCase().includes('sleep') || s.name.toLowerCase().includes('bedtime'));
    const workSlot = slots.find(s => s.name.toLowerCase().includes('work start'));

    const sleepEntries = sleepSlot ? entries.filter(e => e.slotId === sleepSlot.id).sort((a, b) => b.timestamp - a.timestamp) : [];
    const workEntries = workSlot ? entries.filter(e => e.slotId === workSlot.id) : [];

    const earlySleepCount = sleepEntries.filter(e => new Date(e.timestamp).getHours() < 22).length;
    const earlyWorkCount = workEntries.filter(e => new Date(e.timestamp).getHours() < 9).length;

    // Progression tiers for sleep
    const sleepUnlocked_1 = earlySleepCount >= 1;
    const sleepUnlocked_2 = earlySleepCount >= 5;
    const sleepUnlocked_3 = earlySleepCount >= 20;

    // Progression tiers for total logs
    const logsUnlocked_1 = entries.length >= 1;
    const logsUnlocked_2 = entries.length >= 50;
    const logsUnlocked_3 = entries.length >= 200;

    const list: (Badge & { isHidden?: boolean })[] = [
      getBadge('awakened', 'Awakened', 'Record your first mana imprint.', '🌟', 'Common', logsUnlocked_1),
      
      // Sleep Mastery Line
      getBadge('sleep-initiate', 'Shadow Recruit', 'Log your first early sleep (before 10 PM).', '🌑', 'Common', sleepUnlocked_1),
      getBadge('sleep-monarch', 'Shadow Monarch of Sleep', 'Log 5 separate instances of early sleep.', '🌙', 'Legendary', sleepUnlocked_2, !sleepUnlocked_1),
      getBadge('sleep-eternal', 'Eternal Dreamer', 'Achieve 20 nights of restorative sleep.', '🌌', 'Legendary', sleepUnlocked_3, !sleepUnlocked_2),

      // Discipline Line
      getBadge('punctual-shadow', 'Punctual Shadow', 'Log a "Work Start" imprint before 9:00 AM for 3 days.', '⏱️', 'Rare', earlyWorkCount >= 3),
      
      // Grinder Line
      getBadge('grinder-s', 'S-Rank Effort', 'Reach a total of 50 recorded logs.', '⚔️', 'Epic', logsUnlocked_2, !logsUnlocked_1),
      getBadge('grinder-mythic', 'World Eater', 'Reach 200 total logs. The system acknowledges your persistence.', '👹', 'Legendary', logsUnlocked_3, !logsUnlocked_2),
    ];

    return list.filter(b => !b.isHidden || b.isUnlocked);
  }, [entries, slots]);

  useEffect(() => {
    localStorage.setItem('chrono_slots', JSON.stringify(slots));
  }, [slots]);

  useEffect(() => {
    localStorage.setItem('chrono_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (analysis) localStorage.setItem('chrono_analysis', JSON.stringify(analysis));
    if (lastAnalysisTime) localStorage.setItem('chrono_analysis_time', lastAnalysisTime);
  }, [analysis, lastAnalysisTime]);

  useEffect(() => {
    if (focusedSlotId) {
      const now = new Date();
      setEntryTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`);
      setEntryDate(new Date().toISOString().split('T')[0]);
    }
  }, [focusedSlotId]);

  const addEntry = (slotId: string, timeStr: string, dateStr: string, note?: string) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date(dateStr);
    date.setHours(hours, minutes, 0, 0);

    const newEntry: TimeEntry = {
      id: crypto.randomUUID(),
      slotId,
      timestamp: date.getTime(),
      note,
    };
    setEntries(prev => [newEntry, ...prev].sort((a, b) => b.timestamp - a.timestamp));
    setFocusedSlotId(null);
    setEntryNote('');
    setShowGraph(false);
    setQuestClearedMsg(true);
    setTimeout(() => setQuestClearedMsg(false), 3000);
  };

  const removeEntry = (id: string) => {
    if (confirm('Delete this mana imprint from history?')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const addSlot = () => {
    if (!newSlotName.trim()) return;
    setSlots(prev => [...prev, { id: crypto.randomUUID(), name: newSlotName, color: CATEGORY_COLORS[slots.length % CATEGORY_COLORS.length] }]);
    setNewSlotName('');
  };

  const removeSlot = (id: string) => {
    if (confirm('Erase this quest from system history? All linked logs will be lost.')) {
      setSlots(prev => prev.filter(s => s.id !== id));
      setEntries(prev => prev.filter(e => e.slotId !== id));
    }
  };

  const handleAnalyze = async () => {
    if (entries.length === 0) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeTimeData(entries, slots);
      setAnalysis(result);
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastAnalysisTime(now);
      setActiveTab('analytics');
      setTimeout(() => {
        analysisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    } catch (error) { 
      console.error(error); 
    } finally { 
      setIsAnalyzing(false); 
    }
  };

  const systemReset = () => {
    if (confirm('CRITICAL ACTION: Reset the entire system? All slots and logs will be permanently erased.')) {
      setEntries([]);
      setSlots(DEFAULT_SLOTS);
      setAnalysis(null);
      setLastAnalysisTime(null);
      localStorage.clear();
      window.location.reload();
    }
  };

  const RANK_SEQUENCE = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  const NODES_PER_RANK = 25;

  const hunterRank = useMemo(() => {
    const rankIdx = Math.floor(entries.length / NODES_PER_RANK);
    return RANK_SEQUENCE[Math.min(rankIdx, RANK_SEQUENCE.length - 1)];
  }, [entries]);

  const levelProgress = useMemo(() => {
    const count = entries.length;
    const progress = ((count % NODES_PER_RANK) / NODES_PER_RANK) * 100;
    return Math.min(progress, 100);
  }, [entries]);

  const focusedSlot = useMemo(() => slots.find(s => s.id === focusedSlotId), [slots, focusedSlotId]);
  
  const focusedHistory = useMemo(() => {
    if (!focusedSlotId) return [];
    return entries.filter(e => e.slotId === focusedSlotId).slice(0, 10).reverse()
      .map(e => ({ 
        date: new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
        value: new Date(e.timestamp).getHours() + new Date(e.timestamp).getMinutes() / 60 
      }));
  }, [entries, focusedSlotId]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 bg-[#020617] min-h-screen selection:bg-sky-500/30 font-['Rajdhani']">
      
      {questClearedMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-[#0ea5e9] text-white px-12 py-3 rounded border-2 border-white shadow-[0_0_30px_#0ea5e9] system-font italic animate-in slide-in-from-top-4 font-black text-xl pointer-events-none">
          QUEST CLEARED! +10 EXP
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6 border-b border-sky-400/10 pb-8">
        <div className="flex items-center gap-10">
          <div className="space-y-1">
            <h1 className="text-5xl font-black text-white tracking-tighter system-font italic flex items-center gap-3">
              <span className="text-sky-400">[</span> THE SYSTEM <span className="text-sky-400">]</span>
            </h1>
            <p className="text-sky-400/60 font-medium tracking-wide uppercase text-sm">Status: Active Hunter • Level: {Math.floor(entries.length / NODES_PER_RANK) + 1}</p>
          </div>
          <SystemLogo entries={entries} analysis={analysis} badges={badges} />
        </div>
        
        <div className="relative flex bg-slate-900/80 p-1 rounded-lg border border-sky-400/20 backdrop-blur-md w-full md:w-[380px]">
          <div 
            className="absolute top-1 bottom-1 bg-[#0ea5e9] rounded shadow-[0_0_15px_rgba(14,165,233,0.6)] transition-all duration-300 ease-out pointer-events-none"
            style={{ 
              width: 'calc(33.33% - 4px)',
              transform: `translateX(${activeTab === 'log' ? '0%' : activeTab === 'analytics' ? '100%' : '200%'})`,
              left: '4px'
            }}
          ></div>
          <button onClick={() => setActiveTab('log')} className={`relative flex-1 z-10 py-2.5 rounded font-black uppercase tracking-widest system-font text-[9px] transition-colors duration-300 ${activeTab === 'log' ? 'text-white' : 'text-slate-500 hover:text-sky-400/70'}`}>Quest Log</button>
          <button onClick={() => setActiveTab('analytics')} className={`relative flex-1 z-10 py-2.5 rounded font-black uppercase tracking-widest system-font text-[9px] transition-colors duration-300 ${activeTab === 'analytics' ? 'text-white' : 'text-slate-500 hover:text-sky-400/70'}`}>Status</button>
          <button onClick={() => setActiveTab('badges')} className={`relative flex-1 z-10 py-2.5 rounded font-black uppercase tracking-widest system-font text-[9px] transition-colors duration-300 ${activeTab === 'badges' ? 'text-white' : 'text-slate-500 hover:text-sky-400/70'}`}>Awards</button>
        </div>
      </header>

      <main>
        {activeTab === 'log' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-left-4 duration-500">
            <div className="lg:col-span-2 space-y-8">
              <section className="bg-slate-900/40 p-8 rounded-xl border border-sky-400/20 backdrop-blur-sm">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3 system-font italic"><div className="w-1 h-6 bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]"></div> DAILY QUESTS</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {slots.map(slot => (
                    <button key={slot.id} onClick={() => setFocusedSlotId(slot.id)} className="relative overflow-hidden group flex flex-col items-start p-6 rounded-lg border border-sky-400/20 bg-slate-800/20 transition-all hover:border-sky-400/50 hover:bg-slate-800/40 text-left mana-surge-hover">
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-sky-400/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="text-xs font-black uppercase tracking-[0.2em] mb-2 system-font" style={{ color: slot.color }}>Active Skill: {slot.name}</span>
                      <div className="flex items-center justify-between w-full z-10">
                        <span className="text-slate-400 text-sm font-medium italic group-hover:text-white transition-colors">Deploy timestamp...</span>
                        <div className="p-2 rounded border border-sky-400/30 bg-slate-900 group-hover:bg-[#0ea5e9] group-hover:border-sky-300 transition-all duration-300"><PlusIcon /></div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="bg-slate-900/40 p-8 rounded-xl border border-sky-400/20 backdrop-blur-sm overflow-hidden flex flex-col">
                <ManaPulse />
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3 system-font italic self-start"><div className="w-1 h-6 bg-[#0ea5e9] shadow-[0_0_8px_#0ea5e9]"></div> RECENT MANIFESTATIONS</h2>
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
                  {entries.length === 0 ? <div className="text-center py-12 text-slate-500 italic uppercase tracking-widest text-xs">No records in the shadow abyss.</div> : 
                    entries.slice(0, 50).map(entry => {
                      const slot = slots.find(s => s.id === entry.slotId);
                      return (
                        <article key={entry.id} className="flex items-center justify-between p-4 bg-slate-800/20 rounded-lg border border-sky-400/10 hover:border-sky-400/30 transition-all group relative">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded border-2 border-slate-700 flex items-center justify-center text-white font-bold system-font text-xl shadow-[0_0_10px_rgba(0,0,0,0.5)]" style={{ backgroundColor: slot?.color || '#334155', borderColor: `${slot?.color}80` }}>{slot?.name[0] || '?'}</div>
                            <div>
                              <div className="font-bold text-white system-font text-sm uppercase tracking-wider">{slot?.name || 'Unknown Entity'}</div>
                              <div className="text-[10px] font-bold text-sky-400/60 uppercase tracking-widest">{new Date(entry.timestamp).toLocaleDateString()} • {new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                              {entry.note && <div className="mt-1 text-xs italic text-slate-500 border-l-2 border-sky-500/30 pl-2">"{entry.note}"</div>}
                            </div>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); removeEntry(entry.id); }} 
                            className="flex-shrink-0 relative z-10 p-4 bg-slate-900/90 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-500/20 hover:border-red-500/50 transition-all flex items-center justify-center border border-slate-800 shadow-[0_0_15px_rgba(0,0,0,0.4)]" 
                            title="Erase manifestation"
                            aria-label="Delete log entry"
                          >
                            <TrashIcon />
                          </button>
                        </article>
                      );
                    })
                  }
                </div>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="bg-slate-900/60 p-6 rounded-xl border border-sky-400/20 backdrop-blur-md">
                <h3 className="font-bold text-sky-400 mb-4 system-font text-xs uppercase tracking-[0.3em]">Hunter Skills</h3>
                <div className="space-y-2 mb-6 max-h-[250px] overflow-y-auto pr-2">
                  {slots.map(slot => (
                    <div key={slot.id} className="flex items-center justify-between bg-slate-800/30 p-3 rounded border border-sky-400/5 group hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: slot.color, color: slot.color }}></div>
                        <span className="text-xs font-bold text-slate-300 system-font uppercase">{slot.name}</span>
                      </div>
                      <button onClick={() => removeSlot(slot.id)} className="text-slate-600 hover:text-red-500 transition-colors p-1"><TrashIcon /></button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-3">
                  <input type="text" placeholder="New skill name..." value={newSlotName} onChange={(e) => setNewSlotName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSlot()} className="bg-slate-950 border border-sky-400/20 rounded p-3 text-xs system-font text-sky-400 focus:outline-none focus:border-sky-500/50 uppercase tracking-widest" />
                  <button onClick={addSlot} className="bg-slate-800 text-sky-400 border border-sky-400/50 system-font text-xs py-3 rounded font-bold transition-all uppercase tracking-[0.2em] active:scale-95 hover:bg-slate-700/50">Forge New Skill</button>
                </div>
              </section>

              <section className="relative overflow-hidden bg-slate-950 p-0 rounded-xl text-white shadow-[0_0_40px_rgba(14,165,233,0.5)] border border-[#0ea5e9] group/monarch">
                <header className="relative p-6 bg-gradient-to-br from-sky-950 to-slate-950 overflow-hidden border-b border-[#0ea5e9]/80">
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded border bg-[#0ea5e9]/20 border-[#0ea5e9]/50 text-[#0ea5e9]"><SparkleIcon /></div>
                      <div>
                        <h3 className="font-black text-xl tracking-tighter system-font italic text-[#38bdf8]">MONARCH INSIGHTS</h3>
                        <p className="text-[10px] font-black text-[#0ea5e9] uppercase tracking-widest">SYSTEM ONLINE</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-black text-[#0ea5e9] tracking-[0.3em] system-font">RANK</span>
                      <span className="text-4xl font-black text-white leading-none system-font drop-shadow-[0_0_15px_rgba(14,165,233,1)]">{hunterRank}</span>
                    </div>
                  </div>
                </header>
                <div className="p-6 pt-8 space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-end text-[11px] font-black uppercase tracking-[0.2em]">
                      <span className="text-sky-300">Mana Saturation</span>
                      <span className="text-white text-base system-font">{Math.round(levelProgress)}%</span>
                    </div>
                    <div className="h-3 bg-slate-900 rounded-sm overflow-hidden border border-[#0ea5e9]/60 p-[1px]">
                      <div className="h-full bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-white shadow-[0_0_20px_rgba(56,189,248,1)] transition-all duration-1000 ease-out" style={{ width: `${levelProgress}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                       <span>{entries.length % NODES_PER_RANK} / {NODES_PER_RANK} Nodes</span>
                       <span>ASCENSION AT 100%</span>
                    </div>
                  </div>
                  {analysis ? (
                    <article className="p-4 bg-sky-950/50 rounded border border-[#0ea5e9]/50">
                      <p className="text-slate-100 text-xs leading-relaxed font-bold italic"><span className="text-[#38bdf8] font-black not-italic mr-1">ANALYSIS:</span>"{analysis.summary.split('.')[0]}."</p>
                    </article>
                  ) : (
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest text-center py-4 border border-dashed border-[#0ea5e9]/30">Invoke the Monarch for Rank Ascension.</p>
                  )}
                  <div className="pt-2">
                    <button onClick={handleAnalyze} disabled={isAnalyzing || entries.length === 0} className="w-full bg-[#0ea5e9] text-white system-font text-sm py-5 rounded font-black transition-all hover:bg-white hover:text-[#0ea5e9] hover:shadow-[0_0_45px_rgba(14,165,233,1)] disabled:opacity-30 uppercase tracking-[0.4em] active:scale-95 shadow-[0_0_25px_rgba(14,165,233,0.7)]">
                      {isAnalyzing ? 'SYNCHRONIZING...' : 'Invoke Analysis'}
                    </button>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <section className="bg-slate-900/60 p-8 rounded-xl border border-sky-400/20"><Heatmap entries={entries} /></section>
            <section className="bg-slate-900/60 p-8 rounded-xl border border-sky-400/20"><Dashboard entries={entries} slots={slots} /></section>
            {analysis && (
              <section ref={analysisRef} className="bg-slate-900 p-8 rounded-xl border border-sky-500/30 shadow-[0_0_30px_rgba(14,165,233,0.1)]">
                <div className="flex items-center gap-4 mb-8">
                  <div className="bg-[#0ea5e9] p-4 rounded border-2 border-sky-300 text-white shadow-[0_0_20px_rgba(14,165,233,0.5)]"><SparkleIcon /></div>
                  <div>
                    <h2 className="text-3xl font-black text-white system-font italic">SYSTEM ASSESSMENT</h2>
                    <p className="text-xs font-bold text-sky-400 uppercase tracking-[0.3em]">Status Report • S-Rank Analysis</p>
                  </div>
                </div>
                <div className="space-y-8">
                  <article className="bg-slate-800/40 p-6 rounded-lg border border-sky-400/10">
                    <h4 className="text-xs font-black text-sky-400 uppercase tracking-widest mb-3 flex items-center gap-3 system-font">
                      <div className="w-2 h-2 bg-[#0ea5e9] shadow-[0_0_5px_#0ea5e9]"></div>Executive Summary
                    </h4>
                    <p className="text-slate-300 font-medium tracking-wide">{analysis.summary}</p>
                  </article>
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            <section className="bg-slate-900/40 p-8 rounded-xl border border-sky-400/20 backdrop-blur-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-amber-500 p-3 rounded border border-amber-300 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]"><BadgeIcon /></div>
                <div>
                  <h2 className="text-3xl font-black text-white system-font italic uppercase">Achievements</h2>
                  <p className="text-xs font-bold text-amber-500 uppercase tracking-[0.3em]">Class Mastery & Titles</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {badges.map(badge => (
                  <div key={badge.id} className={`relative overflow-hidden p-6 rounded-lg border transition-all duration-500 group ${badge.isUnlocked ? 'bg-slate-800/40 border-sky-400/80 shadow-[0_0_20px_rgba(14,165,233,0.2)]' : 'bg-slate-950/80 border-slate-800 opacity-50 grayscale'}`}>
                    {badge.isUnlocked && <div className="absolute top-0 left-0 w-full h-1 bg-[#0ea5e9] shadow-[0_0_10px_#0ea5e9]"></div>}
                    <div className="flex items-start justify-between mb-4">
                      <div className={`text-4xl transition-transform duration-500 group-hover:scale-125 filter ${badge.isUnlocked ? 'drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]' : ''}`}>{badge.icon}</div>
                      <div className={`text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded border ${
                        badge.isUnlocked ? (
                          badge.rarity === 'Legendary' ? 'text-amber-400 border-amber-400/50 bg-amber-400/10 shadow-[0_0_10px_rgba(245,158,11,0.2)]' :
                          badge.rarity === 'Epic' ? 'text-purple-400 border-purple-400/50 bg-purple-400/10' :
                          'text-sky-400 border-sky-400/50 bg-sky-400/10'
                        ) : 'text-slate-600 border-slate-800 bg-slate-900/10'
                      }`}>{badge.rarity}</div>
                    </div>
                    <h4 className={`text-lg font-black system-font italic uppercase mb-1 ${badge.isUnlocked ? 'text-white' : 'text-slate-600'}`}>{badge.name}</h4>
                    <p className={`text-xs font-medium leading-relaxed italic ${badge.isUnlocked ? 'text-slate-300' : 'text-slate-500'}`}>"{badge.description}"</p>
                    <div className="mt-4 flex items-center justify-between">
                       <span className={`text-[10px] font-black uppercase tracking-widest ${badge.isUnlocked ? 'text-[#0ea5e9]' : 'text-slate-700'}`}>{badge.isUnlocked ? 'UNLOCKED' : 'LOCKED'}</span>
                    </div>
                  </div>
                ))}
                {/* Hidden Quest Placeholder */}
                <div className="relative overflow-hidden p-6 rounded-lg border border-dashed border-slate-800 bg-slate-950/40 opacity-30 flex flex-col items-center justify-center text-center">
                    <div className="text-4xl mb-4 text-slate-700">❓</div>
                    <h4 className="text-sm font-black text-slate-600 uppercase tracking-widest">HIDDEN QUEST</h4>
                    <p className="text-[10px] text-slate-700 mt-2 font-bold uppercase tracking-tighter">Conditions not met for revelation</p>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {focusedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 w-full max-w-lg rounded-lg shadow-[0_0_50px_rgba(14,165,233,0.3)] border-2 border-sky-500 overflow-hidden flex flex-col animate-in zoom-in-95">
            <div className="p-6 bg-slate-950 border-b border-sky-500/30 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-white flex items-center gap-3 system-font italic">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: focusedSlot.color }}></div>{focusedSlot.name} Detail
                </h3>
              </div>
              <button onClick={() => { setFocusedSlotId(null); setShowGraph(false); }} className="p-2 rounded bg-slate-900 border border-sky-500/30 text-sky-400 hover:bg-[#0ea5e9] transition-all"><XIcon /></button>
            </div>
            <div className="p-8 flex-1 space-y-8 overflow-y-auto scrollbar-thin">
              <div className="flex items-center justify-between">
                <button onClick={() => setShowGraph(!showGraph)} className="flex items-center gap-3 text-[10px] font-black text-sky-400/80 hover:text-sky-400 uppercase tracking-[0.3em] group p-2 rounded">
                  <div className="p-1.5 rounded bg-sky-500/10 border border-sky-500/20 group-hover:bg-sky-500/20 transition-all"><ChartIcon /></div>
                  {showGraph ? 'Close Projection' : 'Project History'}
                </button>
                <div className="flex items-center gap-3 bg-slate-950 border border-sky-500/20 px-3 py-1.5 rounded">
                   <CalendarIcon />
                   <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className="bg-transparent text-[10px] font-black text-sky-400 uppercase focus:outline-none cursor-pointer" />
                </div>
              </div>
              {showGraph && (
                <div className="h-44 bg-slate-950/50 rounded border border-sky-500/20 p-4 animate-in slide-in-from-top-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={focusedHistory}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={[0, 24]} />
                      <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid #0ea5e9' }} itemStyle={{ color: '#0ea5e9', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="value" stroke={focusedSlot.color} strokeWidth={3} dot={{ r: 3, fill: focusedSlot.color }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="flex flex-col items-center gap-10">
                <div className="flex flex-col sm:flex-row items-center justify-around w-full gap-10">
                  <ClockDisplay timeStr={entryTime} color={focusedSlot.color} />
                  <div className="flex-1 space-y-6 w-full">
                    <div>
                      <label className="block text-[10px] font-black text-sky-400 uppercase tracking-[0.3em] mb-3">Timestamp</label>
                      <input type="time" value={entryTime} onChange={(e) => setEntryTime(e.target.value)} className="w-full bg-slate-950 border-b-2 border-sky-500/30 p-4 text-3xl font-black text-white system-font focus:outline-none focus:border-sky-500 text-center tracking-tighter" />
                    </div>
                  </div>
                </div>
                <div className="w-full">
                  <label className="block text-[10px] font-black text-sky-400 uppercase tracking-[0.3em] mb-3">Status Note</label>
                  <textarea rows={2} placeholder="Log quest details (quality data boosts EXP)..." value={entryNote} onChange={(e) => setEntryNote(e.target.value)} className="w-full bg-slate-950 border border-sky-500/20 rounded p-4 text-sm font-medium text-slate-300 placeholder:text-slate-700 focus:outline-none transition-all resize-none italic" />
                </div>
              </div>
            </div>
            <div className="p-8 bg-slate-950 border-t border-sky-500/30 grid grid-cols-1 gap-4">
              <button onClick={() => addEntry(focusedSlot.id, entryTime, entryDate, entryNote)} className="w-full py-5 bg-[#0ea5e9] rounded text-white system-font font-black text-xl hover:bg-[#38bdf8] transition-all uppercase tracking-[0.3em] active:scale-95 shadow-[0_0_20px_rgba(14,165,233,0.4)]">Complete Quest</button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-24 pb-12 text-center border-t border-sky-400/10 pt-12 flex flex-col items-center">
        <p className="text-sky-400/20 font-black text-xs uppercase tracking-[0.5em] system-font">THE SHADOW PATH AWAITS</p>
        <button onClick={systemReset} className="mt-8 flex items-center gap-2 text-[10px] font-bold text-red-500/40 hover:text-red-500 transition-colors uppercase tracking-[0.3em]"><RefreshIcon /> INITIALIZE SYSTEM RESET</button>
      </footer>
    </div>
  );
};

export default App;
