
import React from 'react';
import { BrandKit, ProjectAsset } from '../types';

interface BrandKitPanelProps {
  brandKit: BrandKit;
  assets: ProjectAsset[];
  onUpdateBrand: (kit: Partial<BrandKit>) => void;
  onRemoveAsset: (id: string) => void;
}

const BrandKitPanel: React.FC<BrandKitPanelProps> = ({ brandKit, assets, onUpdateBrand, onRemoveAsset }) => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900/40 border border-[#D4AF37]/20 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">Master Brand Kit</h3>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-1">
            <span className="text-[7px] font-bold text-slate-500 uppercase">Primária</span>
            <div className="flex items-center gap-2">
              <input 
                type="color" 
                value={brandKit.primaryColor} 
                onChange={(e) => onUpdateBrand({ primaryColor: e.target.value })}
                className="w-6 h-6 rounded bg-transparent border-none cursor-pointer"
              />
              <span className="text-[9px] font-mono text-white">{brandKit.primaryColor}</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[7px] font-bold text-slate-500 uppercase">Secundária</span>
            <div className="flex items-center gap-2">
              <input 
                type="color" 
                value={brandKit.secondaryColor} 
                onChange={(e) => onUpdateBrand({ secondaryColor: e.target.value })}
                className="w-6 h-6 rounded bg-transparent border-none cursor-pointer"
              />
              <span className="text-[9px] font-mono text-white">{brandKit.secondaryColor}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[7px] font-bold text-slate-500 uppercase">Governança de IA</span>
          <div className="p-2 bg-black/40 rounded-xl border border-white/5 space-y-2">
             <div className="flex flex-wrap gap-1">
                {brandKit.allowedKeywords.map((k, i) => (
                  <span key={i} className="px-1.5 py-0.5 bg-green-500/10 text-green-400 text-[8px] font-bold rounded">+{k}</span>
                ))}
                {brandKit.forbiddenElements.map((k, i) => (
                  <span key={i} className="px-1.5 py-0.5 bg-red-500/10 text-red-400 text-[8px] font-bold rounded">-{k}</span>
                ))}
             </div>
             <p className="text-[8px] text-slate-500 italic">IA validará automaticamente cada frame contra estas diretrizes.</p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Digital Asset Management (DAM)</h3>
          <span className="text-[8px] font-bold text-slate-500">{assets.length} ATIVOS</span>
        </div>
        
        <div className="grid grid-cols-1 gap-2 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
          {assets.map(asset => (
            <div key={asset.id} className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5 group">
              <div className="w-10 h-10 bg-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                {asset.previewUrl ? <img src={asset.previewUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-600">DOC</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[9px] font-black text-white truncate">{asset.name}</p>
                <div className="flex gap-2 items-center">
                  <span className={`text-[7px] font-bold px-1 rounded ${asset.licenseType === 'CRITICAL' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                    {asset.licenseType}
                  </span>
                  {asset.expiryDate && <span className="text-[7px] text-slate-500">Expira: {asset.expiryDate}</span>}
                </div>
              </div>
              <button onClick={() => onRemoveAsset(asset.id)} className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:bg-red-500/10 rounded transition-all">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BrandKitPanel;
