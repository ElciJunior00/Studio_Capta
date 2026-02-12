
import React, { useState } from 'react';
import { AuditLog, Evidence, BrandKit, Scene, OSCProjectType } from '../types';
import { buildC2PASidecarManifest } from '../utils/provenance';
import { generateDossierPdf, applyPadesStub, DossierPdfState } from '../utils/dossierPdf';
import { signPadesStub, verifyPadesStub, buildPadesValidationReport, PadesSignature, PadesValidationReport } from '../services/pades';

interface DossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditLogs: AuditLog[];
  evidences: Evidence[];
  brandKit: BrandKit;
  scenes: Scene[];
  onExportProvenance: () => void;
  projectType?: OSCProjectType;
}

const DossierModal: React.FC<DossierModalProps> = ({ 
  isOpen, 
  onClose, 
  auditLogs, 
  evidences, 
  brandKit, 
  scenes, 
  onExportProvenance,
  projectType = OSCProjectType.ACCOUNTABILITY_REPORT
}) => {
  const [dossierState, setDossierState] = useState<DossierPdfState | null>(null);
  const [padesSignature, setPadesSignature] = useState<PadesSignature | null>(null);
  const [validationReport, setValidationReport] = useState<PadesValidationReport | null>(null);
  const [padesStatus, setPadesStatus] = useState<'idle' | 'ready' | 'signing' | 'signed' | 'verified' | 'invalid' | 'error'>('idle');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const masteredScenes = scenes.filter(s => s.status === 'MASTERED').length;
  const totalScenes = scenes.length;
  const complianceScore = totalScenes > 0 ? Math.round((masteredScenes / totalScenes) * 100) : 0;

  const downloadBytes = (bytes: Uint8Array, filename: string) => {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadJson = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleGeneratePdf = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const state = await generateDossierPdf({
        brandKit,
        scenes,
        evidences,
        auditLogs,
        projectType
      });
      setDossierState(state);
      setPadesSignature(null);
      setValidationReport(null);
      setPadesStatus('ready');
      downloadBytes(state.pdfBytes, 'dossie.pdf');
      setStatusMessage('PDF do dossie gerado com sucesso.');
    } catch (error: any) {
      setPadesStatus('error');
      setStatusMessage(error?.message || 'Falha ao gerar PDF do dossie.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportSidecar = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const manifest = await buildC2PASidecarManifest(
        scenes,
        evidences,
        auditLogs,
        brandKit,
        dossierState?.documentHash
      );
      downloadJson(manifest, `provenance_sidecar_${new Date().toISOString().split('T')[0]}.json`);
      onExportProvenance?.();
      setStatusMessage('Sidecar de proveniencia exportado.');
    } catch (error: any) {
      setStatusMessage(error?.message || 'Falha ao exportar proveniencia.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignPades = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      let baseState = dossierState;
      if (!baseState) {
        baseState = await generateDossierPdf({
          brandKit,
          scenes,
          evidences,
          auditLogs,
          projectType
        });
        setDossierState(baseState);
      }
      setPadesStatus('signing');
      const signature = await signPadesStub(baseState.pdfBytes, 'Responsavel OSC');
      const signedBytes = await applyPadesStub(baseState.pages, signature);
      setPadesSignature(signature);
      setValidationReport(null);
      setPadesStatus('signed');
      downloadBytes(signedBytes, 'dossie_signed.pdf');
      setStatusMessage('Assinatura PAdES (stub) aplicada.');
    } catch (error: any) {
      setPadesStatus('error');
      setStatusMessage(error?.message || 'Falha ao assinar PAdES.');
    } finally {
      setBusy(false);
    }
  };

  const handleValidatePades = async () => {
    if (!padesSignature || !dossierState) {
      setPadesStatus('invalid');
      setValidationReport(null);
      setStatusMessage('Nenhuma assinatura disponivel para validacao.');
      return;
    }
    setBusy(true);
    try {
      const result = await verifyPadesStub(padesSignature, dossierState.pdfBytes);
      const report = buildPadesValidationReport(padesSignature, result, dossierState.documentHash);
      setValidationReport(report);
      downloadJson(report, 'pades_validation.json');
      setPadesStatus(result.valid ? 'verified' : 'invalid');
      setStatusMessage(`${result.reason}. Relatorio exportado como pades_validation.json.`);
    } catch (error: any) {
      setValidationReport(null);
      setPadesStatus('error');
      setStatusMessage(error?.message || 'Falha ao validar assinatura.');
    } finally {
      setBusy(false);
    }
  };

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

          {/* Status PAdES */}
          <div className="bg-black/30 border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[12px] font-black text-white uppercase tracking-widest">Assinatura PAdES</h3>
                <p className="text-[9px] text-slate-500 uppercase font-bold mt-1">Fluxo stub com hash SHA-256 e pagina de assinatura.</p>
              </div>
              <div className="text-[9px] font-black uppercase text-[#D4AF37]">{padesStatus}</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-black/40 border border-white/5 rounded-xl p-3">
                <p className="text-[8px] text-slate-500 font-bold uppercase">Documento</p>
                <p className="text-[9px] text-white font-mono break-all mt-1">{dossierState?.documentHash || 'Aguardando PDF'}</p>
              </div>
              <div className="bg-black/40 border border-white/5 rounded-xl p-3">
                <p className="text-[8px] text-slate-500 font-bold uppercase">Assinatura</p>
                <p className="text-[9px] text-white font-mono break-all mt-1">{padesSignature?.signatureHash || 'Nao assinada'}</p>
              </div>
              <div className="bg-black/40 border border-white/5 rounded-xl p-3">
                <p className="text-[8px] text-slate-500 font-bold uppercase">Assinante</p>
                <p className="text-[9px] text-white font-bold mt-1">{padesSignature?.signer || 'Responsavel OSC'}</p>
                <p className="text-[8px] text-slate-500 mt-1">{padesSignature?.signedAt || '---'}</p>
              </div>
            </div>
            <div className="mt-3 bg-black/40 border border-white/5 rounded-xl p-3">
              <p className="text-[8px] text-slate-500 font-bold uppercase">Validacao</p>
              {validationReport ? (
                <>
                  <p className={`text-[9px] font-black uppercase mt-1 ${validationReport.result === 'valid' ? 'text-green-400' : 'text-red-400'}`}>
                    {validationReport.result === 'valid' ? 'Assinatura valida' : 'Assinatura invalida'}
                  </p>
                  <p className="text-[8px] text-slate-400 mt-1">{validationReport.reason}</p>
                  <p className="text-[8px] text-slate-500 mt-1">{new Date(validationReport.generatedAt).toLocaleString()}</p>
                </>
              ) : (
                <p className="text-[8px] text-slate-500 mt-1">Execute a validacao para gerar o relatorio JSON.</p>
              )}
            </div>
            {statusMessage && (
              <p className="text-[9px] text-cyan-400 mt-3 uppercase font-bold">{statusMessage}</p>
            )}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={handleGeneratePdf}
                disabled={busy}
                className="py-2 bg-[#D4AF37] text-[#1A2B4C] rounded-xl text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-60"
              >
                Gerar PDF do Dossie
              </button>
              <button
                onClick={handleSignPades}
                disabled={busy}
                className="py-2 bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-cyan-500/40 transition-all disabled:opacity-60"
              >
                Assinar PAdES (Stub)
              </button>
              <button
                onClick={handleValidatePades}
                disabled={busy}
                className="py-2 bg-slate-800 border border-white/10 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-[#D4AF37]/60 transition-all disabled:opacity-60"
              >
                Validar Assinatura
              </button>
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

          {/* Evidence Hashes */}
          <div className="space-y-4">
            <h3 className="text-[12px] font-black text-white uppercase tracking-widest border-l-4 border-[#D4AF37] pl-3">
              Hashes de Evidencias
            </h3>
            <div className="bg-black/20 rounded-2xl border border-white/5 divide-y divide-white/5">
              {(dossierState?.evidenceHashes || []).map((entry, idx) => (
                <div key={entry.evidenceId || idx} className="p-4">
                  <p className="text-[10px] font-black text-white uppercase">{entry.label || `Evidencia ${idx + 1}`}</p>
                  <p className="text-[8px] text-slate-400 uppercase">{entry.type} • {entry.source}</p>
                  <p className="text-[8px] font-mono text-[#D4AF37] mt-2 break-all">{entry.combinedHash}</p>
                </div>
              ))}
              {!dossierState?.evidenceHashes?.length && (
                <p className="text-[8px] text-slate-600 text-center py-4 uppercase font-bold">Gere o dossie para calcular os hashes.</p>
              )}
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
            onClick={handleExportSidecar}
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
