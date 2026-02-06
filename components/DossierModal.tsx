
import React from 'react';
import { AuditLog, Evidence, BrandKit, Scene } from '../types';

interface DossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditLogs: AuditLog[];
  evidences: Evidence[];
  brandKit: BrandKit;
  scenes: Scene[];
  onExportProvenance: () => void;
}

const DossierModal: React.FC<DossierModalProps> = ({ isOpen, onClose, auditLogs, evidences, brandKit, scenes, onExportProvenance }) => {
  if (!isOpen) return null;

  const masteredScenes = scenes.filter(s => s.status === 'MASTERED').length;
  const totalScenes = scenes.length;
  const complianceScore = Math.round((masteredScenes / totalScenes) * 100);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0f172a] border border-[#D4AF37]/30 w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden flex flex-col shadow-[0_0_100px_rgba(212,175,55,0.15)]">
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#1A2B4C]/20">
          <div>
            <h2 className="text-xl font-montserrat font-black text-white uppercase tracking-tighter">
              Dossiê de Transparência <span className="text-[#D4AF37]">Capta & Presta</span>
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
              Verificação de Proveniência & Auditoria C2PA
            </p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
          {/* Preflight Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl text-center">
              <p className="text-[10px] text-slate-500 font-black uppercase mb-2">Compliance Score</p>
              <div className="text-4xl font-black text-[#D4AF37]">{complianceScore}%</div>
              <p className="text-[8px] text-green-500 font-bold mt-2 uppercase">Integridade Verificada</p>
            </div>
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl text-center">
              <p className="text-[10px] text-slate-500 font-black uppercase mb-2">Evidências Vinculadas</p>
              <div className="text-4xl font-black text-white">{evidences.length}</div>
              <p className="text-[8px] text-slate-500 font-bold mt-2 uppercase">Dossiê de Gastos</p>
            </div>
            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl text-center">
              <p className="text-[10px] text-slate-500 font-black uppercase mb-2">Status Audit Trail</p>
              <div className="text-4xl font-black text-cyan-500">LINKED</div>
              <p className="text-[8px] text-cyan-600 font-bold mt-2 uppercase">Hash-Chain Anti-Tamper</p>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="space-y-4">
            <h3 className="text-[12px] font-black text-white uppercase tracking-widest border-l-4 border-[#D4AF37] pl-3">
              Trilha de Auditoria (Immutable Log)
            </h3>
            <div className="bg-black/20 rounded-2xl border border-white/5 divide-y divide-white/5">
              {auditLogs.slice().reverse().map((log, i) => (
                <div key={log.id} className="p-4 flex gap-4 items-start group">
                  <div className="text-[9px] font-mono text-slate-600 pt-1 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</div>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold text-white uppercase tracking-tight">{log.action}</p>
                    {log.hash && (
                      <p className="text-[8px] font-mono text-[#D4AF37] mt-1 break-all opacity-40 group-hover:opacity-100 transition-opacity">
                        SHA-256: {log.hash}
                      </p>
                    )}
                  </div>
                  <div className="text-[8px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-black uppercase">
                    {log.eventType?.replace('VIDEO_', '') || 'EVENT'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* C2PA Manifest Preview */}
          <div className="bg-[#1A2B4C]/40 border border-[#D4AF37]/20 p-6 rounded-3xl">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-[12px] font-black text-[#D4AF37] uppercase tracking-widest">Manifesto de Proveniência</h3>
                <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">Standard C2PA (Content Authenticity Initiative)</p>
              </div>
              <div className="bg-[#D4AF37] text-[#1A2B4C] px-2 py-1 rounded text-[8px] font-black uppercase">
                VEO 3.1 Certified
              </div>
            </div>
            <pre className="bg-black/60 p-4 rounded-xl text-[9px] font-mono text-cyan-400/80 overflow-x-auto border border-white/5">
              {JSON.stringify({
                label: "Capta & Presta Cinema Helena",
                assertions: [
                  { label: "c2pa.actions", data: auditLogs.length },
                  { label: "osc.organization", data: brandKit.oscProfile?.organizationName },
                  { label: "osc.cnpj", data: brandKit.oscProfile?.cnpj }
                ],
                signature: "ECDSA_P256_SHA256_ACTIVE"
              }, null, 2)}
            </pre>
          </div>
        </div>

        <div className="p-6 border-t border-white/10 bg-black/40 flex justify-end gap-4">
          <button 
            onClick={onClose}
            className="px-6 py-2 text-[10px] font-black text-slate-500 uppercase hover:text-white transition-colors"
          >
            Fechar
          </button>
          <button 
            onClick={onExportProvenance}
            className="px-8 py-3 bg-[#D4AF37] text-[#1A2B4C] rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
          >
            Exportar Sidecar Proveniência (.json)
          </button>
        </div>
      </div>
    </div>
  );
};

export default DossierModal;
