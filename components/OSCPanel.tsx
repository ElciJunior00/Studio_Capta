
import React, { useState } from 'react';
import { OSCProjectType, Evidence, AuditLog, BrandKit } from '../types';

interface OSCPanelProps {
  projectType: OSCProjectType;
  evidences: Evidence[];
  auditLogs: AuditLog[];
  brandKit: BrandKit;
  onUpdateProjectType: (type: OSCProjectType) => void;
  onAddEvidence: (ev: Omit<Evidence, 'id'>) => void;
  onInsertInTimeline: (ev: Evidence) => void;
  onExportProvenance?: () => void;
}

const OSCPanel: React.FC<OSCPanelProps> = ({ 
  projectType, 
  evidences, 
  auditLogs, 
  brandKit,
  onUpdateProjectType,
  onAddEvidence,
  onInsertInTimeline,
  onExportProvenance
}) => {
  const [showEvidenceForm, setShowEvidenceForm] = useState(false);
  const [newEvidence, setNewEvidence] = useState<Partial<Evidence>>({
    type: 'RECEIPT',
    label: '',
    description: '',
    metaData: { date: new Date().toISOString().split('T')[0] }
  });

  return (
    <div className="space-y-6">
      {/* Seletor de Template de Projeto */}
      <div className="bg-[#1A2B4C]/40 border border-[#D4AF37]/30 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4">Template de Projeto OSC</h3>
        <div className="grid grid-cols-1 gap-2">
          {([
            { id: OSCProjectType.GRANT_APPLICATION, label: 'Edital - Inscrição' },
            { id: OSCProjectType.EXPENSE_JUSTIFICATION, label: 'Comprovação de Despesa' },
            { id: OSCProjectType.ACCOUNTABILITY_REPORT, label: 'Relato de Execução' }
          ]).map(t => (
            <button
              key={t.id}
              onClick={() => onUpdateProjectType(t.id)}
              className={`w-full px-4 py-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                projectType === t.id 
                ? 'bg-[#D4AF37] text-[#1A2B4C] border-[#D4AF37]' 
                : 'bg-black/40 border-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Módulo de Evidências */}
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Módulo de Evidências</h3>
          <button 
            onClick={() => setShowEvidenceForm(!showEvidenceForm)}
            className="p-1 bg-[#D4AF37] text-[#1A2B4C] rounded text-[8px] font-black uppercase"
          >
            + Adicionar
          </button>
        </div>

        {showEvidenceForm && (
          <div className="bg-black/40 p-3 rounded-xl border border-[#D4AF37]/20 mb-4 space-y-3">
            <input 
              type="text" 
              placeholder="Título da Evidência"
              className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-white outline-none"
              value={newEvidence.label}
              onChange={e => setNewEvidence({...newEvidence, label: e.target.value})}
            />
            <div className="grid grid-cols-2 gap-2">
              <select 
                className="bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-white outline-none"
                value={newEvidence.type}
                onChange={e => setNewEvidence({...newEvidence, type: e.target.value as any})}
              >
                <option value="RECEIPT">Recibo/Nota</option>
                <option value="PHOTO">Foto</option>
                <option value="VIDEO">Vídeo</option>
                <option value="DOCUMENT">Contrato/Lista</option>
              </select>
              <input 
                type="date" 
                className="bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-white outline-none"
                value={newEvidence.metaData?.date}
                onChange={e => setNewEvidence({...newEvidence, metaData: {...newEvidence.metaData!, date: e.target.value}})}
              />
            </div>
            <button 
              onClick={() => {
                onAddEvidence(newEvidence as Evidence);
                setShowEvidenceForm(false);
              }}
              className="w-full py-2 bg-[#D4AF37] text-[#1A2B4C] rounded-lg text-[9px] font-black uppercase"
            >
              Salvar Evidência
            </button>
          </div>
        )}

        <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
          {evidences.map(ev => (
            <div key={ev.id} className="flex items-center gap-3 bg-black/20 p-2.5 rounded-xl border border-white/5 group">
              <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-[8px] font-bold text-slate-500">
                {ev.type.substring(0,3)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[9px] font-black text-white truncate uppercase">{ev.label}</p>
                <p className="text-[7px] text-slate-500 font-bold">{ev.metaData.date} &bull; {ev.type}</p>
              </div>
              <button 
                onClick={() => onInsertInTimeline(ev)}
                className="px-2 py-1 bg-cyan-600/20 text-cyan-400 border border-cyan-600/30 rounded text-[7px] font-black uppercase hover:bg-cyan-600 hover:text-white transition-all"
              >
                Inserir
              </button>
            </div>
          ))}
          {evidences.length === 0 && (
            <p className="text-[8px] text-slate-600 text-center py-4 uppercase font-bold">Nenhuma evidência vinculada</p>
          )}
        </div>
      </div>

      {/* Proveniência Verificável */}
      <div className="bg-[#1A2B4C]/60 border border-[#D4AF37]/40 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-3">Proveniência Verificável</h3>
        <p className="text-[8px] text-slate-400 mb-4 uppercase font-bold leading-tight">Gere o sidecar C2PA contendo o hash-chain de auditoria e vínculos de evidência.</p>
        <button 
          onClick={onExportProvenance}
          className="w-full py-3 bg-[#D4AF37] text-[#1A2B4C] rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
        >
          Exportar Proveniência
        </button>
      </div>

      {/* Trilha de Auditoria */}
      <div className="bg-black/60 border border-white/10 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Trilha de Auditoria (Chain)</h3>
        <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
          {auditLogs.slice().reverse().map(log => (
            <div key={log.id} className="border-l-2 border-[#D4AF37] pl-3 py-1 relative group">
              <div className="flex justify-between text-[8px] font-bold text-slate-500 uppercase">
                <span>{log.user}</span>
                <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
              <p className="text-[9px] text-slate-300 font-medium">{log.action}</p>
              {log.hash && (
                <div className="mt-1 text-[6px] font-mono text-cyan-500 break-all opacity-0 group-hover:opacity-100 transition-opacity">
                  HASH: {log.hash.substring(0, 32)}...
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OSCPanel;
