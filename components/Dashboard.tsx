
import React, { useMemo, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { TimeEntry, TimeSlot, DailyData } from '../types';

interface DashboardProps {
  entries: TimeEntry[];
  slots: TimeSlot[];
}

const Dashboard: React.FC<DashboardProps> = ({ entries, slots }) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [inspectDate, setInspectDate] = useState<string>(() => {
    const today = new Date();
    return today.toLocaleDateString('en-CA'); // YYYY-MM-DD
  });

  const getLocalDateString = (timestamp: number) => {
    try {
      return new Date(timestamp).toLocaleDateString('en-CA');
    } catch (e) {
      return '';
    }
  };

  const chartData = useMemo(() => {
    const dataByDate: Record<string, DailyData> = {};

    entries.forEach(e => {
      const isoDate = getLocalDateString(e.timestamp);
      if (!isoDate) return;
      
      if (startDate && isoDate < startDate) return;
      if (endDate && isoDate > endDate) return;

      const d = new Date(e.timestamp);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const hoursSinceMidnight = d.getHours() + d.getMinutes() / 60;

      if (!dataByDate[dateStr]) {
        dataByDate[dateStr] = { date: dateStr };
      }
      dataByDate[dateStr][e.slotId] = hoursSinceMidnight;
    });

    return Object.values(dataByDate).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [entries, startDate, endDate]);

  const dailyChronicle = useMemo(() => {
    return entries
      .filter(e => getLocalDateString(e.timestamp) === inspectDate)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [entries, inspectDate]);

  const sleepAnalysis = useMemo(() => {
    const isSleepSlot = (slotId: string) => {
      const slot = slots.find(s => s.id === slotId);
      if (!slot) return false;
      const name = slot.name.toLowerCase();
      return name.includes('sleep') || name.includes('bedtime') || name.includes('rest');
    };

    const allSorted = [...entries].sort((a, b) => a.timestamp - b.timestamp);
    const firstEntryToday = dailyChronicle[0];
    if (!firstEntryToday) return null;

    const firstEntryIndex = allSorted.findIndex(e => e.id === firstEntryToday.id);
    let sleepEntry = null;
    let wakeEntry = null;

    for (let i = firstEntryIndex; i >= 0; i--) {
      if (isSleepSlot(allSorted[i].slotId)) {
        sleepEntry = allSorted[i];
        wakeEntry = allSorted[i + 1];
        break;
      }
    }

    if (!sleepEntry || !wakeEntry) return null;

    const diffMs = wakeEntry.timestamp - sleepEntry.timestamp;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    const format12h = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    return {
      duration: `${hours}h ${minutes}m`,
      start: format12h(sleepEntry.timestamp),
      end: format12h(wakeEntry.timestamp),
      color: slots.find(s => s.id === sleepEntry!.slotId)?.color || '#6366f1'
    };
  }, [entries, slots, dailyChronicle, inspectDate]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-950 p-4 border border-sky-500/50 rounded shadow-2xl backdrop-blur-xl">
          <p className="font-bold text-sky-400 mb-2 system-font text-xs uppercase tracking-widest border-b border-sky-500/20 pb-1">{label}</p>
          {payload.map((p: any) => {
            const h24 = Math.floor(p.value);
            const min = Math.round((p.value % 1) * 60);
            const period = h24 >= 12 && h24 < 24 ? 'PM' : 'AM';
            let h12 = h24 % 12;
            if (h12 === 0) h12 = 12;
            const timeStr = `${h12}:${min.toString().padStart(2, '0')} ${period}`;
            return (
              <p key={p.dataKey} className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: p.stroke }}>
                {slots.find(s => s.id === p.dataKey)?.name}: {timeStr}
              </p>
            );
          })}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-slate-900/60 p-8 rounded-xl border-2 border-sky-400/30 flex flex-col relative overflow-hidden group">
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]"></div>
          <div className="relative z-10">
            <h3 className="text-sm font-black text-sky-400 mb-6 uppercase tracking-[0.4em] system-font border-b border-sky-500/20 pb-2 flex items-center justify-between">
              CHRONICLE INSPECTOR
              <span className="text-[10px] animate-pulse text-sky-500/50 font-bold">READY_TO_SCAN</span>
            </h3>
            <div className="mb-8">
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">Select Target Cycle</label>
              <input 
                type="date" 
                value={inspectDate} 
                onChange={(e) => setInspectDate(e.target.value)}
                className="w-full bg-slate-950 border-2 border-sky-500/30 rounded p-4 text-sky-300 system-font text-lg focus:outline-none focus:border-sky-500/60 transition-all appearance-none cursor-pointer"
              />
            </div>
            <div className="space-y-6">
              <div className="p-5 bg-slate-950/80 rounded border-2 border-sky-500/20 shadow-inner">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">Sleep Manifestation</h4>
                {sleepAnalysis ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-end justify-between">
                      <span className="text-4xl font-black system-font text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" style={{ color: sleepAnalysis.color }}>
                        {sleepAnalysis.duration}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                       <div className="bg-slate-900 p-2 rounded border border-sky-500/10">
                          <p className="text-[8px] font-black text-slate-500 uppercase italic">Start</p>
                          <p className="text-xs font-bold text-sky-300 uppercase">{sleepAnalysis.start}</p>
                       </div>
                       <div className="bg-slate-900 p-2 rounded border border-sky-500/10">
                          <p className="text-[8px] font-black text-slate-500 uppercase italic">End</p>
                          <p className="text-xs font-bold text-emerald-400 uppercase">{sleepAnalysis.end}</p>
                       </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-600 text-[10px] font-black uppercase tracking-widest text-center italic py-4">No sleep nodes detected for this cycle.</p>
                )}
              </div>
              <div className="space-y-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Cycle Sequence</h4>
                <div className="max-h-[180px] overflow-y-auto pr-2 scrollbar-thin space-y-2">
                  {dailyChronicle.length > 0 ? dailyChronicle.map(e => {
                    const slot = slots.find(s => s.id === e.slotId);
                    return (
                      <div key={e.id} className="flex items-center justify-between p-3 bg-slate-950/40 border border-sky-500/5 rounded group hover:border-sky-500/30 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-1 h-4" style={{ backgroundColor: slot?.color }}></div>
                          <span className="text-[11px] font-bold text-slate-200 uppercase system-font">{slot?.name}</span>
                        </div>
                        <span className="text-[10px] font-black text-sky-500/60">{new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                      </div>
                    );
                  }) : <p className="text-[9px] text-slate-600 italic uppercase text-center py-4">Timeline is empty.</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-slate-900/40 p-8 rounded-xl border border-sky-400/20 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <h3 className="text-2xl font-black text-white system-font italic flex items-center gap-3">
                <div className="w-1.5 h-6 bg-sky-500 shadow-[0_0_12px_#0ea5e9]"></div> MANA FLOW CHRONOLOGY
            </h3>
            <div className="flex items-center gap-2 bg-slate-950/50 p-2 rounded-lg border border-sky-500/10">
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent border-none px-2 py-1 text-[11px] font-bold text-sky-400 focus:outline-none w-28 uppercase tracking-tighter" />
              <span className="text-slate-600 font-black text-[9px] tracking-widest">TO</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent border-none px-2 py-1 text-[11px] font-bold text-sky-400 focus:outline-none w-28 uppercase tracking-tighter" />
            </div>
          </div>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                <YAxis 
                  axisLine={false} tickLine={false} domain={[0, 24]} ticks={[0, 6, 12, 18, 24]}
                  tickFormatter={(val) => {
                    if (val === 0 || val === 24) return '12 AM';
                    if (val === 12) return '12 PM';
                    return val < 12 ? `${val} AM` : `${val - 12} PM`;
                  }}
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="rect" wrapperStyle={{ paddingTop: '24px', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px' }} />
                {slots.map(slot => (
                  <Area key={slot.id} type="monotone" dataKey={slot.id} name={slot.name} stroke={slot.color} fill={`url(#color-${slot.id})`} strokeWidth={3} connectNulls />
                ))}
                <defs>
                  {slots.map(slot => (
                    <linearGradient key={slot.id} id={`color-${slot.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={slot.color} stopOpacity={0.3}/><stop offset="95%" stopColor={slot.color} stopOpacity={0}/>
                    </linearGradient>
                  ))}
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/40 p-8 rounded-xl border border-sky-400/20 hover:border-sky-400/40 transition-all">
          <h3 className="text-[11px] font-black text-sky-400 mb-8 uppercase tracking-[0.4em] system-font border-b border-sky-500/10 pb-2">Mastered Disciplines</h3>
          <div className="space-y-4">
            {slots.map(slot => {
                const count = entries.filter(e => e.slotId === slot.id).length;
                return (
                    <div key={slot.id} className="flex items-center justify-between group cursor-default">
                        <div className="flex items-center gap-4">
                            <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_10px_currentColor] group-hover:animate-pulse" style={{ backgroundColor: slot.color, color: slot.color }}></div>
                            <span className="text-slate-200 font-black system-font text-xs uppercase tracking-[0.2em] group-hover:text-sky-400 transition-colors">{slot.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                             <span className="text-white text-base font-black system-font bg-slate-800 px-3 py-1 rounded border border-sky-500/20 group-hover:border-sky-500/50 transition-all">{count}</span>
                             <span className="text-slate-600 text-[9px] font-black uppercase tracking-widest">NODES</span>
                        </div>
                    </div>
                );
            })}
          </div>
        </div>
        <div className="bg-slate-900/60 p-8 rounded-xl border-2 border-sky-400/20 flex flex-col justify-center relative overflow-hidden group">
            <div className="text-center relative z-10">
                <span className="text-7xl font-black text-white system-font italic drop-shadow-[0_0_20px_rgba(56,189,248,0.4)] transition-all group-hover:scale-105 inline-block">{entries.length}</span>
                <p className="text-sky-400 mt-6 font-black uppercase tracking-[0.5em] text-[11px]">Cumulative Mana Imprints</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
