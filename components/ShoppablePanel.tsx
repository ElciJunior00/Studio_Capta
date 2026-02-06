
import React from 'react';
import { Scene, ProductTag } from '../types';

interface ShoppablePanelProps {
  scene: Scene;
  onAddTag: (tag: Omit<ProductTag, 'id'>) => void;
  onRemoveTag: (id: string) => void;
}

const ShoppablePanel: React.FC<ShoppablePanelProps> = ({ scene, onAddTag, onRemoveTag }) => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Timestamps Compráveis</h3>
          <span className="text-[8px] font-black bg-[#D4AF37]/20 text-[#D4AF37] px-2 py-0.5 rounded">MODO SHOPPABLE</span>
        </div>

        <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
          {scene.productTags?.length ? scene.productTags.map(tag => (
            <div key={tag.id} className="flex items-center gap-3 bg-black/40 p-3 rounded-xl border border-white/5 group">
              <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center text-[10px] font-bold">TAG</div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black text-white truncate">{tag.name}</p>
                <div className="flex gap-2 items-center">
                  <span className="text-[9px] font-mono text-[#D4AF37]">{tag.price}</span>
                  <span className="text-[7px] text-slate-500 font-bold uppercase">{new Date(tag.timestamp * 1000).toISOString().substr(14, 5)}</span>
                </div>
              </div>
              <button onClick={() => onRemoveTag(tag.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1">
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          )) : (
            <div className="py-8 text-center">
              <p className="text-[9px] text-slate-500 uppercase font-black">Nenhum produto marcado no take</p>
              <p className="text-[8px] text-slate-600 mt-1 uppercase">Clique no frame para marcar um item</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Engajamento & CTAs</h3>
        <div className="grid grid-cols-2 gap-3">
          <button className="p-3 bg-black/40 border border-white/5 rounded-xl text-[8px] font-black text-white uppercase hover:border-[#D4AF37]/50 transition-all">
            Injetar QR Code
          </button>
          <button className="p-3 bg-black/40 border border-white/5 rounded-xl text-[8px] font-black text-white uppercase hover:border-[#D4AF37]/50 transition-all">
            Overlay de Cupom
          </button>
        </div>
      </div>

      <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/20 p-4 rounded-2xl">
         <div className="flex gap-3 items-center">
           <div className="w-10 h-10 bg-[#D4AF37] rounded-lg flex items-center justify-center">
             <svg className="w-6 h-6 text-[#1A2B4C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
           </div>
           <div>
             <p className="text-[9px] font-black text-white uppercase">Checkout Nativo</p>
             <p className="text-[8px] text-[#D4AF37] font-bold">API DE PAGAMENTOS ATIVA</p>
           </div>
         </div>
      </div>
    </div>
  );
};

export default ShoppablePanel;
