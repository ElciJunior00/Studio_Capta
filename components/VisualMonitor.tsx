
import React, { useEffect, useState } from 'react';
import { AudioSettings } from '../types';

interface VisualMonitorProps {
  activeAudioSettings?: AudioSettings;
}

const VisualMonitor: React.FC<VisualMonitorProps> = ({ activeAudioSettings }) => {
  const [parade, setParade] = useState<number[]>(new Array(20).fill(0).map(() => Math.random() * 100));
  const [loudnessHistory, setLoudnessHistory] = useState<number[]>(new Array(30).fill(0));

  useEffect(() => {
    const interval = setInterval(() => {
      setParade(new Array(20).fill(0).map(() => Math.random() * 100));
      setLoudnessHistory(prev => [...prev.slice(1), Math.random() * 100]);
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-black/80 border border-white/10 rounded-xl p-3 h-full flex flex-col gap-3">
      <div className="flex justify-between items-center px-1">
        <div className="flex gap-2">
          <span className="text-[6px] font-black text-green-500 uppercase tracking-widest">32-BIT FLOAT</span>
          <span className="text-[6px] font-black text-slate-500 uppercase tracking-widest">48 KHZ</span>
        </div>
        <div className="flex gap-2">
           <span className="text-[6px] font-black text-[#D4AF37] uppercase tracking-widest">EBU R128</span>
        </div>
      </div>

      {/* Waveform / Parade */}
      <div className="flex-1 flex flex-col min-h-[60px]">
        <div className="flex justify-between text-[7px] font-bold text-slate-500 uppercase mb-1">
          <span>Master Output Waveform</span>
          <span>0 dBFS</span>
        </div>
        <div className="flex-1 relative flex items-center gap-[1px] border-y border-white/10 bg-black/40 px-1">
          {parade.map((val, i) => (
            <div 
              key={i} 
              className={`flex-1 ${val > 85 ? 'bg-red-500' : val > 70 ? 'bg-yellow-400' : 'bg-[#D4AF37]'}`}
              style={{ height: `${val}%`, transition: 'height 0.1s ease-out' }} 
            />
          ))}
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#D4AF37]/20 pointer-events-none" />
        </div>
      </div>

      {/* Audio Stems Metering */}
      <div className="space-y-2">
        <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Stem Metering (L/R)</span>
        <div className="grid grid-cols-3 gap-2">
          {(['voice', 'music', 'ambience'] as const).map(stem => (
             <div key={stem} className="space-y-1">
               <div className="h-12 bg-black/60 rounded border border-white/5 relative overflow-hidden flex">
                 <div className="flex-1 flex flex-col-reverse gap-[1px] p-[1px]">
                   <div 
                    className={`w-full rounded-sm ${stem === 'voice' ? 'bg-[#D4AF37]' : stem === 'music' ? 'bg-pink-500' : 'bg-cyan-500'}`} 
                    style={{ height: `${(activeAudioSettings?.stems[stem] || 0) * (Math.random() * 0.4 + 0.6) * 100}%` }}
                   />
                 </div>
                 <div className="flex-1 flex flex-col-reverse gap-[1px] p-[1px] opacity-70">
                   <div 
                    className={`w-full rounded-sm ${stem === 'voice' ? 'bg-[#D4AF37]' : stem === 'music' ? 'bg-pink-500' : 'bg-cyan-500'}`} 
                    style={{ height: `${(activeAudioSettings?.stems[stem] || 0) * (Math.random() * 0.4 + 0.6) * 100}%` }}
                   />
                 </div>
               </div>
               <span className="text-[5px] font-black text-slate-500 uppercase block text-center">{stem}</span>
             </div>
          ))}
        </div>
      </div>

      {/* LUFS / Loudness History */}
      <div className="h-10 border-t border-white/5 pt-2">
         <div className="flex justify-between text-[5px] font-black text-slate-700 uppercase mb-1">
            <span>Loudness History (LUFS)</span>
            <span className={activeAudioSettings?.autoLoudness ? 'text-green-500' : 'text-slate-500'}>
              {activeAudioSettings?.autoLoudness ? 'FIXED -14' : 'DYNAMIC'}
            </span>
         </div>
         <div className="h-full flex items-end gap-[1px]">
            {loudnessHistory.map((h, i) => (
              <div key={i} className="flex-1 bg-slate-800" style={{ height: `${activeAudioSettings?.autoLoudness ? 70 : h}%` }} />
            ))}
         </div>
      </div>
    </div>
  );
};

export default VisualMonitor;
