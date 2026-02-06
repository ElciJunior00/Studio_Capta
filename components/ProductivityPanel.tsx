
import React from 'react';
import { Scene, TimedCaption, Highlight, AudioSettings } from '../types';

interface ProductivityPanelProps {
  scene: Scene;
  onUpdateCaptions: (captions: TimedCaption[]) => void;
  onUpdateAudioSettings: (key: string, value: any) => void;
  onUpdateVisualSettings: (key: string, value: any) => void;
  onExportSRT?: () => void;
  onPromptEdit?: (prompt: string) => void;
  onExtend?: () => void;
  onSeek?: (time: number) => void;
  onAutoEnhanceAudio?: () => void;
}

const ProductivityPanel: React.FC<ProductivityPanelProps> = ({ 
  scene, 
  onUpdateCaptions, 
  onUpdateAudioSettings, 
  onUpdateVisualSettings,
  onExportSRT,
  onPromptEdit,
  onExtend,
  onSeek,
  onAutoEnhanceAudio
}) => {
  const hasFiller = scene.timedCaptions?.some(c => c.isFiller);

  const applyMagicCut = () => {
    if (!scene.timedCaptions) return;
    const cleaned = scene.timedCaptions.map(c => ({
      ...c,
      isDeleted: c.isFiller ? true : c.isDeleted
    }));
    onUpdateCaptions(cleaned);
    onUpdateAudioSettings('isMagicCutActive', true);
  };

  const toggleWord = (index: number) => {
    if (!scene.timedCaptions) return;
    const next = [...scene.timedCaptions];
    next[index] = { ...next[index], isDeleted: !next[index].isDeleted };
    onUpdateCaptions(next);
  };

  const updateStem = (stem: keyof AudioSettings['stems'], value: number) => {
    const nextStems = { ...scene.audioSettings?.stems, [stem]: value };
    onUpdateAudioSettings('stems', nextStems);
  };

  const speakers = Array.from(new Set(scene.timedCaptions?.map(c => c.speaker || 'Unknown') || [])) as string[];

  return (
    <div className="space-y-6 overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">IA Director Toolbox</h3>
        <div className="flex gap-1">
           <button 
            disabled={!scene.videoUrl}
            onClick={onExtend}
            className="px-2 py-1 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg text-[8px] font-black uppercase border border-[#D4AF37]/30 hover:bg-[#D4AF37] hover:text-[#1A2B4C] transition-all disabled:opacity-30"
           >
            Extender (7s)
           </button>
           <button 
            onClick={onExportSRT}
            disabled={!scene.timedCaptions}
            className="px-2 py-1 bg-cyan-500/10 text-cyan-400 rounded-lg text-[8px] font-black uppercase border border-cyan-500/30 hover:bg-cyan-500 hover:text-white transition-all disabled:opacity-30"
           >
            SRT
           </button>
        </div>
      </div>

      {/* Engenharia de Áudio Avançada (IA) */}
      <div className="bg-black/40 border border-[#D4AF37]/20 rounded-2xl p-4 space-y-4">
        <div className="flex justify-between items-center mb-1">
           <span className="text-[8px] font-black text-[#D4AF37] uppercase tracking-[0.2em]">Engenharia de Áudio IA</span>
           <button 
            onClick={onAutoEnhanceAudio}
            className="text-[7px] font-black text-white bg-[#D4AF37] px-2 py-1 rounded uppercase animate-pulse-slow"
           >
             Auto-Mix Master
           </button>
        </div>

        {/* Isolation & NR Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between text-[7px] font-bold text-slate-500 uppercase">
              <span>Isolamento Voz</span>
              <span className="text-[#D4AF37]">{Math.round((scene.audioSettings?.dialogueIsolation || 0) * 100)}%</span>
            </div>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={scene.audioSettings?.dialogueIsolation || 0}
              onChange={(e) => onUpdateAudioSettings('dialogueIsolation', parseFloat(e.target.value))}
              className="w-full accent-[#D4AF37] h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[7px] font-bold text-slate-500 uppercase">
              <span>Redução Ruído</span>
              <span className="text-cyan-400">{Math.round((scene.audioSettings?.adaptiveNoiseReduction || 0) * 100)}%</span>
            </div>
            <input 
              type="range" min="0" max="1" step="0.01" 
              value={scene.audioSettings?.adaptiveNoiseReduction || 0}
              onChange={(e) => onUpdateAudioSettings('adaptiveNoiseReduction', parseFloat(e.target.value))}
              className="w-full accent-cyan-400 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Stem Mixer */}
        <div className="space-y-3 pt-2 border-t border-white/5">
          <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Separação de Stems (Remix)</span>
          <div className="flex gap-4">
            {(['voice', 'music', 'ambience'] as const).map(stem => (
               <div key={stem} className="flex-1 space-y-1">
                 <div className="h-20 bg-black/40 rounded-lg relative flex flex-col justify-end p-1">
                   <div 
                    className={`w-full rounded-sm transition-all duration-300 ${stem === 'voice' ? 'bg-[#D4AF37]' : stem === 'music' ? 'bg-pink-500' : 'bg-cyan-500'}`} 
                    style={{ height: `${(scene.audioSettings?.stems[stem] || 0) * 100}%` }}
                   />
                   {/* Removed orient="vertical" as it is non-standard and causes TS errors */}
                   <input 
                    type="range" min="0" max="1" step="0.05"
                    value={scene.audioSettings?.stems[stem] || 0}
                    onChange={(e) => updateStem(stem, parseFloat(e.target.value))}
                    className="absolute inset-0 opacity-0 cursor-ns-resize"
                   />
                 </div>
                 <span className="text-[6px] font-black text-slate-500 uppercase block text-center">{stem}</span>
               </div>
            ))}
          </div>
        </div>

        {/* Intelligent Features */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button 
            onClick={() => onUpdateAudioSettings('autoLoudness', !scene.audioSettings?.autoLoudness)}
            className={`py-1.5 rounded-lg border text-[7px] font-black uppercase transition-all ${scene.audioSettings?.autoLoudness ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-black/20 border-white/5 text-slate-600'}`}
          >
            Normalizar (-14 LUFS)
          </button>
          <button 
            onClick={() => onUpdateAudioSettings('deReverb', scene.audioSettings?.deReverb === 1 ? 0 : 1)}
            className={`py-1.5 rounded-lg border text-[7px] font-black uppercase transition-all ${scene.audioSettings?.deReverb > 0.5 ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-black/20 border-white/5 text-slate-600'}`}
          >
            De-Reverb Inteligente
          </button>
        </div>
      </div>

      {/* Text-Based Editor */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-4 overflow-hidden flex flex-col h-40">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">Edição por Transcrição</span>
          <button onClick={applyMagicCut} disabled={!hasFiller} className="text-[7px] font-black text-[#D4AF37] uppercase animate-pulse disabled:hidden">Auto-Cut Fillers</button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
           <div className="flex flex-wrap gap-x-1.5 gap-y-2">
              {scene.timedCaptions?.map((c, i) => (
                <button 
                  key={i} 
                  onClick={() => {
                    if (onSeek) onSeek(c.start);
                    toggleWord(i);
                  }}
                  className={`text-[11px] px-1 py-0.5 rounded transition-all relative group ${
                    c.isDeleted 
                      ? 'text-slate-600 line-through bg-red-500/10' 
                      : c.isFiller 
                        ? 'text-yellow-400 bg-yellow-400/5' 
                        : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {c.word}
                </button>
              ))}
              {!scene.timedCaptions && <p className="text-[9px] text-slate-500 italic py-4 text-center w-full">Sincronize áudio para habilitar edição por texto.</p>}
           </div>
        </div>
      </div>

      {/* Editing by Prompt */}
      <div className="space-y-3">
        <h4 className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Refinamento Dirigido</h4>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Ex: 'Remova o fundo', 'Aumente o 4K', 'Inpainting temporal'..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onPromptEdit) onPromptEdit(e.currentTarget.value);
            }}
            className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-[10px] text-white outline-none focus:border-[#D4AF37]/50"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
             <span className="text-[7px] font-bold text-slate-600 uppercase">Press Enter</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductivityPanel;
