
import React, { useState } from 'react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminTab = 'DOCS' | 'SYSTEM' | 'SECURITY';

const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('DOCS');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-[#0b0f1a] border border-[#D4AF37]/40 w-full max-w-5xl max-h-[92vh] rounded-[2rem] overflow-hidden flex flex-col shadow-[0_0_150px_rgba(212,175,55,0.2)]">
        
        {/* Header Admin */}
        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-[#1A2B4C]/40">
          <div className="flex items-center gap-4">
            <div className="bg-[#D4AF37] p-2.5 rounded-xl shadow-lg">
              <svg className="w-6 h-6 text-[#1A2B4C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <div>
              <h2 className="text-2xl font-montserrat font-black text-white uppercase tracking-tighter">Console de <span className="text-[#D4AF37]">Administração</span></h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1 italic">Internal Gov & Documentation Portal</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Nav */}
          <div className="w-64 bg-black/40 border-r border-white/5 p-6 space-y-2">
            {[
              { id: 'DOCS', label: 'Documentação', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
              { id: 'SYSTEM', label: 'Status do Sistema', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
              { id: 'SECURITY', label: 'Logs de Segurança', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as AdminTab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === t.id 
                  ? 'bg-[#D4AF37] text-[#1A2B4C] shadow-lg' 
                  : 'text-slate-500 hover:bg-white/5 hover:text-white'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={t.icon} /></svg>
                {t.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-slate-900/10">
            {activeTab === 'DOCS' && (
              <div className="space-y-12">
                <section>
                  <h3 className="text-[#D4AF37] text-lg font-black uppercase tracking-widest mb-6 border-b border-[#D4AF37]/20 pb-2 flex items-center gap-3">
                    <span className="w-2 h-2 bg-[#D4AF37] rounded-full"></span>
                    Arquitetura de Vídeo Generativa
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                      <h4 className="text-white text-[12px] font-black uppercase mb-4">VEO 3.1 Pro & Fast</h4>
                      <ul className="text-[11px] text-slate-400 space-y-3 font-medium">
                        <li><strong className="text-slate-200">Veo 3.1 Generate:</strong> Utilizado para o <span className="text-[#D4AF37]">Master Render</span>. Suporta 1080p nativo, 24fps cinema e grão de película realista.</li>
                        <li><strong className="text-slate-200">Veo 3.1 Fast:</strong> Utilizado para <span className="text-cyan-400">Quick Drafts</span>. Otimizado para latência e previews rápidos de 720p.</li>
                        <li><strong className="text-slate-200">Parâmetros:</strong> 16:9 Cinema, prompt injection dinâmico baseado no Brand Kit, shallow depth of field (f/2.8 sim).</li>
                      </ul>
                    </div>
                    <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                      <h4 className="text-white text-[12px] font-black uppercase mb-4">Prompt Engineering Helena</h4>
                      <div className="bg-black/60 p-4 rounded-xl border border-white/10 font-mono text-[9px] text-[#D4AF37]">
                        "MASTERPIECE CINEMATIC TAKE: [USER_PROMPT]. Ultra-realistic 4K, 35mm film stock, shallow depth of field, anamorphic lens flares..."
                      </div>
                      <p className="text-[10px] text-slate-500 mt-3 italic font-medium">A IA injeta automaticamente diretrizes de iluminação "Golden Hour" para manter a consistência do personagem.</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-cyan-400 text-lg font-black uppercase tracking-widest mb-6 border-b border-cyan-400/20 pb-2 flex items-center gap-3">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>
                    Inteligência de Áudio & Dublagem
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-black/40 p-5 rounded-2xl border border-white/5">
                      <h4 className="text-white text-[10px] font-black uppercase mb-3">TTS Cinematográfico</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Utiliza <span className="text-white">Gemini 2.5 Flash TTS</span> com perfis de voz pré-configurados (Zephyr, Kore) para gerar dublagem com inflexão emocional.
                      </p>
                    </div>
                    <div className="bg-black/40 p-5 rounded-2xl border border-white/5">
                      <h4 className="text-white text-[10px] font-black uppercase mb-3">Engenharia de Stems</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Separação inteligente de <span className="text-white">Voz, Música e Ambiente</span> via Processamento de Sinal Digital (DSP) orientado por IA.
                      </p>
                    </div>
                    <div className="bg-black/40 p-5 rounded-2xl border border-white/5">
                      <h4 className="text-white text-[10px] font-black uppercase mb-3">Normalização R128</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        O sistema garante que todo o output masterizado esteja em <span className="text-white">-14 LUFS</span>, seguindo padrões globais de streaming.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-green-500 text-lg font-black uppercase tracking-widest mb-6 border-b border-green-500/20 pb-2 flex items-center gap-3">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Governança & Proveniência (C2PA)
                  </h3>
                  <div className="bg-[#1A2B4C]/20 border border-green-500/30 p-8 rounded-3xl space-y-6">
                    <div className="flex gap-6">
                      <div className="flex-1 space-y-4">
                        <h4 className="text-white text-sm font-black uppercase tracking-tight">Hash-Chain Imutável</h4>
                        <p className="text-[12px] text-slate-400 leading-relaxed">
                          Cada ação realizada no estúdio (criação, edição, render, vinculação de nota fiscal) gera um <span className="text-green-400">Hash SHA-256</span> que é encadeado ao anterior. 
                          Isso cria uma trilha de auditoria à prova de adulteração necessária para conformidade do Marco Bancário e OSCs.
                        </p>
                      </div>
                      <div className="w-64 bg-black/60 p-4 rounded-xl border border-white/10 font-mono text-[8px] text-cyan-400">
                        JSON Manifest Structure:<br/>
                        {`{
  "label": "c2pa.actions",
  "assertions": [
    { "action": "ai.generation" },
    { "action": "evidence.link" }
  ]
}`}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                        <span className="text-[10px] font-black text-slate-500 uppercase">W3C Credential</span>
                        <p className="text-[11px] text-slate-300 mt-1">Pronto para Verifiable Credentials.</p>
                      </div>
                      <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                        <span className="text-[10px] font-black text-slate-500 uppercase">ICP-Brasil Ready</span>
                        <p className="text-[11px] text-slate-300 mt-1">Ganchos para assinatura digital Qualificada.</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-slate-200 text-lg font-black uppercase tracking-widest mb-6 border-b border-white/10 pb-2 flex items-center gap-3">
                    <span className="w-2 h-2 bg-slate-200 rounded-full"></span>
                    Ferramentas de Produtividade Director
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { t: 'Magic Cut', d: 'Remoção automática de "fillers" via transcrição.' },
                      { t: 'Color Match', d: 'LUTs profissionais como Golden Helena e Teal/Orange.' },
                      { t: 'Auto-Mask', d: 'IA para detecção e rotoscopia de objetos.' },
                      { t: 'Inpainting', d: 'Preenchimento generativo de frames para remoção de logos.' }
                    ].map(item => (
                      <div key={item.t} className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <h5 className="text-[10px] font-black text-[#D4AF37] uppercase mb-1">{item.t}</h5>
                        <p className="text-[9px] text-slate-500 leading-tight">{item.d}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'SYSTEM' && (
              <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-black/40 p-8 rounded-3xl border border-white/5 space-y-6">
                       <h4 className="text-[12px] font-black text-white uppercase tracking-widest">Performance das APIs</h4>
                       <div className="space-y-4">
                          {[
                            { name: 'Gemini VEO 3.1', val: 98, status: 'Healthy' },
                            { name: 'Gemini 3 Pro', val: 99, status: 'Healthy' },
                            { name: 'Asset Management API', val: 100, status: 'Stable' },
                            { name: 'Crypto Hash Engine', val: 100, status: 'Active' }
                          ].map(api => (
                            <div key={api.name} className="space-y-2">
                               <div className="flex justify-between text-[10px] font-bold uppercase">
                                  <span className="text-slate-400">{api.name}</span>
                                  <span className="text-green-500">{api.status}</span>
                               </div>
                               <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-[#D4AF37]" style={{ width: `${api.val}%` }}></div>
                                </div>
                            </div>
                          ))}
                       </div>
                    </div>
                    <div className="bg-black/40 p-8 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
                       <div className="w-24 h-24 border-8 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin mb-6"></div>
                       <h4 className="text-2xl font-black text-white uppercase tracking-tighter">99.9% UPTIME</h4>
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-2">SLA de Produção Cinematográfica</p>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === 'SECURITY' && (
              <div className="space-y-4">
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-red-500 uppercase tracking-widest">Incident & Security Log</h3>
                    <div className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-500 text-[10px] font-black rounded-lg uppercase">Monitoramento em Tempo Real</div>
                 </div>
                 <div className="bg-black/60 rounded-3xl border border-white/5 overflow-hidden">
                    <table className="w-full text-left text-[10px] uppercase font-bold">
                       <thead className="bg-white/5 text-slate-500">
                          <tr>
                             <th className="p-4">Timestamp</th>
                             <th className="p-4">Evento</th>
                             <th className="p-4">Usuário/Agente</th>
                             <th className="p-4">Nível</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-white/5 text-slate-300">
                          {[
                            { time: '14:23:01', event: 'Hash-Chain Genesis Created', user: 'VEO_DIRECTOR', level: 'INFO' },
                            { time: '14:24:55', event: 'C2PA Sidecar Exported', user: 'SYSTEM_UI', level: 'AUDIT' },
                            { time: '15:10:12', event: 'API Key Validation Success', user: 'AUTH_GATEWAY', level: 'SEC' },
                            { time: '15:45:33', event: 'Visual Asset Hashed', user: 'MEDIA_PROC', level: 'DATA' }
                          ].map((row, i) => (
                            <tr key={i} className="hover:bg-white/5 transition-colors">
                               <td className="p-4 font-mono text-slate-500">{row.time}</td>
                               <td className="p-4 text-white">{row.event}</td>
                               <td className="p-4 text-cyan-500">{row.user}</td>
                               <td className="p-4">
                                  <span className={`px-2 py-0.5 rounded text-[8px] ${row.level === 'INFO' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>{row.level}</span>
                               </td>
                            </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Admin */}
        <div className="p-8 bg-black/60 border-t border-white/5 flex justify-between items-center">
           <div className="flex gap-4 items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Internal Control Systems Online &bull; v1.4.0-Cinema</span>
           </div>
           <button 
            onClick={onClose}
            className="px-10 py-4 bg-[#D4AF37] text-[#1A2B4C] rounded-2xl font-black text-[12px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
           >
             Fechar Console
           </button>
        </div>
      </div>
    </div>
  );
};

export default AdminModal;
