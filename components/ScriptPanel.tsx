
import React, { useState } from 'react';
import { CameraMovement, SceneType, SceneStatus } from '../types';

interface ScriptPanelProps {
  onApplyTakes: (takes: any[]) => void;
  onAnalyze: (text: string) => Promise<any>;
}

const ScriptPanel: React.FC<ScriptPanelProps> = ({ onApplyTakes, onAnalyze }) => {
  const [scriptText, setScriptText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!scriptText.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await onAnalyze(scriptText);
      setAnalysisResult(result);
    } catch (error) {
      alert("Erro ao analisar roteiro. Tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="bg-slate-900/40 border border-[#D4AF37]/20 rounded-2xl p-4 flex flex-col h-[40%]">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Editor de Roteiro Bruto</h3>
          <span className="text-[8px] text-slate-500 font-bold uppercase">{scriptText.length} CARACTERES</span>
        </div>
        <textarea
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          placeholder="Cole aqui o roteiro ou ideia central da campanha Helena..."
          className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-[11px] text-white outline-none resize-none focus:border-[#D4AF37]/50"
        />
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || !scriptText.trim()}
          className={`mt-3 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
            isAnalyzing 
            ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
            : 'bg-[#D4AF37] text-[#1A2B4C] shadow-lg hover:scale-[1.02]'
          }`}
        >
          {isAnalyzing ? 'O Diretor está analisando...' : 'Processar via Diretor de Produção IA'}
        </button>
      </div>

      {analysisResult && (
        <div className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-4 overflow-hidden flex flex-col">
          <div className="mb-4">
             <h4 className="text-[9px] font-black text-white uppercase tracking-widest mb-2 flex items-center gap-2">
               <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
               Notas da Direção
             </h4>
             <div className="bg-cyan-500/5 border border-cyan-500/20 p-3 rounded-xl">
               <p className="text-[10px] text-slate-300 italic leading-relaxed font-medium">
                 "{analysisResult.directorNotes}"
               </p>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
             <h4 className="text-[9px] font-black text-white uppercase tracking-widest mb-2">Takes Sugeridos</h4>
             {analysisResult.suggestedTakes.map((take: any, i: number) => (
               <div key={i} className="bg-white/5 border border-white/10 p-3 rounded-xl group hover:border-[#D4AF37]/40 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-black text-[#D4AF37] uppercase">Take {i+1}: {take.title}</span>
                    <span className="text-[8px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">{take.cameraMovement}</span>
                  </div>
                  <p className="text-[9px] text-slate-400 mb-2">{take.description}</p>
                  <div className="text-[8px] font-mono text-cyan-500/80 bg-black/40 p-2 rounded truncate">
                    PROMPT: {take.visualPrompt}
                  </div>
               </div>
             ))}
          </div>

          <button
            onClick={() => onApplyTakes(analysisResult.suggestedTakes)}
            className="mt-4 py-3 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-500 transition-all shadow-xl"
          >
            Aplicar Sugestões à Timeline
          </button>
        </div>
      )}

      {!analysisResult && !isAnalyzing && (
        <div className="flex-1 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center p-8 opacity-40">
           <svg className="w-12 h-12 text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2zM14 2v4h4" /></svg>
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Nenhum roteiro processado ainda</p>
        </div>
      )}
    </div>
  );
};

export default ScriptPanel;
