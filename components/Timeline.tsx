
import React, { useRef, useEffect } from 'react';
import { Scene } from '../types';

interface TimelineProps {
  scenes: Scene[];
  selectedScene: Scene;
  currentTime: number;
  onSelectScene: (scene: Scene) => void;
  onSeek: (time: number) => void;
}

const Timeline: React.FC<TimelineProps> = ({ scenes, selectedScene, currentTime, onSelectScene, onSeek }) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const totalDuration = 10; // Assuming mock duration for visual track sizing

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    onSeek(percentage * totalDuration);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-4 shadow-2xl overflow-hidden flex flex-col gap-4">
      <div className="flex justify-between items-center mb-1 px-2">
         <div className="flex gap-4">
            <div className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> ONLINE
            </div>
            <div className="text-[10px] font-mono text-slate-500 uppercase">
              MASTER TIMELINE &bull; {scenes.length} TRACKS
            </div>
         </div>
         <div className="text-[12px] font-mono font-black text-white bg-black/40 px-3 py-1 rounded-lg border border-white/5">
            {formatTime(currentTime)}
         </div>
      </div>

      <div className="relative h-48 bg-black/20 rounded-2xl border border-white/5 overflow-hidden flex flex-col p-1 gap-1">
        {/* Playhead */}
        <div 
          className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-50 pointer-events-none"
          style={{ left: `${(currentTime / totalDuration) * 100}%` }}
        >
          <div className="absolute -top-1 -left-1.5 w-4 h-4 bg-red-500 rotate-45 border border-white/20"></div>
        </div>

        {/* Tracks */}
        <div ref={timelineRef} onClick={handleTimelineClick} className="flex-1 space-y-1 relative cursor-crosshair">
          {/* Visual Track */}
          <div className="h-14 bg-white/5 rounded-lg flex relative overflow-hidden group">
            <div className="absolute inset-y-0 left-0 w-24 bg-slate-800/80 border-r border-white/5 z-10 flex items-center px-3 text-[8px] font-black uppercase text-slate-500">
               VIDEO V1
            </div>
            <div className="flex-1 flex gap-0.5 ml-24">
               {scenes.map(s => (
                 <div 
                  key={s.id} 
                  onClick={(e) => { e.stopPropagation(); onSelectScene(s); }}
                  className={`flex-1 h-full relative transition-all border-l border-r border-white/10 ${s.id === selectedScene.id ? 'bg-[#D4AF37]/40 ring-2 ring-inset ring-[#D4AF37]' : 'bg-slate-700/30 hover:bg-slate-700/50'}`}
                 >
                   <div className="absolute top-1 left-2 text-[7px] font-black text-white/50 uppercase truncate max-w-full">
                     {s.title}
                   </div>
                   {s.videoUrl && (
                     <div className="absolute inset-0 opacity-20 pointer-events-none">
                       <img src="https://picsum.photos/seed/thumb/200/50" className="w-full h-full object-cover grayscale" alt="thumb" />
                     </div>
                   )}
                 </div>
               ))}
            </div>
          </div>

          {/* Audio Track */}
          <div className="h-10 bg-white/5 rounded-lg flex relative overflow-hidden">
            <div className="absolute inset-y-0 left-0 w-24 bg-slate-800/80 border-r border-white/5 z-10 flex items-center px-3 text-[8px] font-black uppercase text-slate-500">
               AUDIO A1
            </div>
            <div className="flex-1 ml-24 flex items-center px-4">
              <div className="w-full h-4 bg-green-500/20 rounded relative overflow-hidden">
                <div className="absolute inset-0 flex items-center gap-[2px]">
                   {new Array(100).fill(0).map((_, i) => (
                     <div key={i} className="w-1 bg-green-400/40" style={{ height: `${Math.random() * 100}%` }}></div>
                   ))}
                </div>
              </div>
            </div>
          </div>

          {/* Captions Track */}
          <div className="h-8 bg-white/5 rounded-lg flex relative overflow-hidden">
             <div className="absolute inset-y-0 left-0 w-24 bg-slate-800/80 border-r border-white/5 z-10 flex items-center px-3 text-[8px] font-black uppercase text-slate-500">
               TXT T1
            </div>
            <div className="flex-1 ml-24 flex items-center gap-2 px-4">
               {selectedScene.timedCaptions?.slice(0, 10).map((c, i) => (
                 <div key={i} className="h-4 bg-cyan-500/30 border border-cyan-500/40 px-2 rounded text-[6px] text-cyan-200 font-bold flex items-center whitespace-nowrap">
                   {c.word.toUpperCase()}
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Ruler */}
        <div className="h-6 bg-black/40 border-t border-white/5 flex relative ml-24">
           {new Array(11).fill(0).map((_, i) => (
             <div key={i} className="flex-1 border-l border-white/10 text-[7px] font-mono text-slate-600 pl-1 pt-1">
               0{i}:00
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default Timeline;
