
import React from 'react';
import { Scene, GrowthInsight, CreativeVariation } from '../types';

interface GrowthPanelProps {
  scene: Scene;
  onExtractShorts: () => void;
  onGenerateVariation: (context: string) => void;
}

const GrowthPanel: React.FC<GrowthPanelProps> = ({ scene, onExtractShorts, onGenerateVariation }) => {
  const insight = scene.growthInsight || {
    score: 84,
    predictedRetention: 72,
    bestPlatform: 'TIKTOK',
    reasoning: 'A iluminação quente na transição favorece retenção orgânica.'
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-[#1A2B4C] to-black border border-[#D4AF37]/30 rounded-2xl p-4 shadow-lg">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Pre-flight Performance Score</h3>
          <span className="text-2xl font-black text-white">{insight.score}<span className="text-[10px] text-[#D4AF37]">/100</span></span>
        </div>
        
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-4">
          <div className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all" style={{ width: `${insight.score}%` }}></div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-black/40 p-3 rounded-xl border border-white/5">
            <p className="text-[7px] text-slate-500 font-bold uppercase mb-1">Retenção Prevista</p>
            <p className="text-sm font-black text-white">{insight.predictedRetention}%</p>
          </div>
          <div className="bg-black/40 p-3 rounded-xl border border-white/5">
            <p className="text-[7px] text-slate-500 font-bold uppercase mb-1">Melhor Canal</p>
            <p className="text-sm font-black text-cyan-400">{insight.bestPlatform}</p>
          </div>
        </div>

        <p className="text-[9px] text-slate-400 italic leading-relaxed">
          <span className="text-[#D4AF37] font-bold">Insight IA:</span> {insight.reasoning}
        </p>
      </div>

      <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">DCO & Variações Criativas</h3>
        <div className="space-y-2">
          {['Público Doadores', 'Empresas ESG', 'Acessibilidade'].map((ctx) => (
            <button 
              key={ctx}
              onClick={() => onGenerateVariation(ctx)}
              className="w-full flex justify-between items-center p-3 bg-black/20 hover:bg-[#D4AF37]/10 border border-white/5 rounded-xl transition-all group"
            >
              <span className="text-[10px] font-bold text-slate-300 group-hover:text-white">{ctx}</span>
              <span className="text-[8px] bg-[#D4AF37] text-[#1A2B4C] px-2 py-0.5 rounded font-black">GERAR</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Content Repurposing</h3>
        <button 
          onClick={onExtractShorts}
          className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 13H5v-2h14v2z"/></svg>
          Extrair Long → Shorts
        </button>
        <p className="text-[8px] text-slate-500 text-center mt-3 uppercase font-bold tracking-tighter">Gera automaticamente 3 variações com copy otimizada</p>
      </div>
    </div>
  );
};

export default GrowthPanel;
