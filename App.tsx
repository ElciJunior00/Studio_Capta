
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import SceneCard from './components/SceneCard';
import VideoPreview, { VideoPreviewHandle } from './components/VideoPreview';
import VisualMonitor from './components/VisualMonitor';
import Dashboard from './components/Dashboard';
import CollaborationPanel from './components/CollaborationPanel';
import BrandKitPanel from './components/BrandKitPanel';
import OSCPanel from './components/OSCPanel';
import ScriptPanel from './components/ScriptPanel';
import Timeline from './components/Timeline';
import DossierModal from './components/DossierModal';
import AdminModal from './components/AdminModal';
import { SCENES as INITIAL_SCENES } from './constants';
import { Scene, VideoGenerationState, AspectRatio, UsageStats, BrandKit, ProjectAsset, ProjectVersion, SceneStatus, OSCProjectType, Evidence, AuditLog, AuditEventType, CameraMovement, LensType, LightingStyle, SceneType } from './types';
import { startVideoGeneration, pollVideoOperation, analyzeScript, generateHelenaVoice } from './services/gemini';
import { hashFile } from './utils/crypto';

const DEFAULT_BRAND: BrandKit = {
  primaryColor: '#D4AF37',
  secondaryColor: '#1A2B4C',
  fontFamily: 'Montserrat',
  allowedKeywords: ['professional', 'elegant', 'cinematic realism', 'anamorphic', 'high-fidelity', 'ethical production'],
  forbiddenElements: ['low quality', 'blurry faces', 'unstable camera', 'unprofessional aesthetics'],
  oscProfile: {
    organizationName: 'Capta & Presta OSC',
    cnpj: '00.000.000/0001-00'
  }
};

type PanelTab = 'SCENES' | 'ROTEIRO' | 'OSC' | 'BRAND' | 'COLLAB';

function App() {
  const [activeTab, setActiveTab] = useState<PanelTab>('SCENES');
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [brandKit, setBrandKit] = useState<BrandKit>(DEFAULT_BRAND);
  const [assets, setAssets] = useState<ProjectAsset[]>([]);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  
  const [cameraMovement, setCameraMovement] = useState<CameraMovement>('STATIC');
  const [lensType, setLensType] = useState<LensType>('35MM_PRIME');
  const [lightingStyle, setLightingStyle] = useState<LightingStyle>('NATURAL');

  const [projectType, setProjectType] = useState<OSCProjectType>(OSCProjectType.GRANT_APPLICATION);
  const [evidences, setEvidences] = useState<Evidence[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  
  const [scenes, setScenes] = useState<Scene[]>(INITIAL_SCENES.map((s, i) => ({ 
    ...s, 
    id: `scene-${i}`,
    status: SceneStatus.DRAFT,
    comments: [],
    versions: [{ id: 'v1', label: 'Draft Original', createdAt: new Date().toISOString(), prompt: s.prompt, visualSettings: s.visualSettings as any }],
    activeVersionId: 'v1'
  })));
  
  const [selectedScene, setSelectedScene] = useState<Scene>(scenes[0]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [currentTime, setCurrentTime] = useState(0);
  const [usage, setUsage] = useState<UsageStats>({ totalGenerations: 0, totalTokens: 0, estimatedUSD: 0 });
  const [videoState, setVideoState] = useState<VideoGenerationState>({ isGenerating: false, status: 'idle', aspectRatio: '16:9' });
  const videoPreviewRef = useRef<VideoPreviewHandle>(null);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      } else {
        setHasApiKey(true);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeyDialog = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const addAuditLog = async (action: string, eventType: AuditEventType, meta?: Record<string, any>) => {
    const timestamp = new Date().toISOString();
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      action,
      user: 'VEO AI Director',
      timestamp,
      eventType,
      meta
    };
    setAuditLogs(prev => [...prev, newLog]);
  };

  const updateSceneProperty = (id: string, property: keyof Scene, value: any) => {
    setScenes(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, [property]: value } : s);
      const selected = updated.find(s => s.id === id);
      if (selected) setSelectedScene(selected);
      return updated;
    });
  };

  const generateVideo = async (isMaster: boolean = false) => {
    if (!hasApiKey) {
      handleOpenKeyDialog();
      return;
    }

    setVideoState({ isGenerating: true, status: isMaster ? 'master_render' : 'fast_render', aspectRatio, isMasterMode: isMaster });
    addAuditLog(isMaster ? `Gerando Take "video_helena" Master` : `Gerando Preview "video_helena"`, AuditEventType.VIDEO_RENDER_STARTED, { 
      sceneId: selectedScene.id,
      isMaster
    });
    
    try {
      let audioBase64 = selectedScene.audioData;
      if (!audioBase64 && selectedScene.scriptText) {
        audioBase64 = await generateHelenaVoice(selectedScene.scriptText);
        updateSceneProperty(selectedScene.id, 'audioData', audioBase64);
        addAuditLog(`Voz IA Helena gerada com sucesso`, AuditEventType.AUDIO_GENERATION_COMPLETED);
      }

      const operation = await startVideoGeneration(
        selectedScene.prompt, 
        aspectRatio, 
        isMaster, 
        selectedScene.visualSettings?.cameraMovement || cameraMovement, 
        selectedScene.visualSettings?.lens || lensType,
        selectedScene.visualSettings?.lighting || lightingStyle
      );
      
      let currentOperation = operation;
      let done = false;
      while (!done) {
        await new Promise(resolve => setTimeout(resolve, 8000));
        currentOperation = await pollVideoOperation(currentOperation);
        done = (currentOperation as any).done;
      }
      
      const response = (currentOperation as any).response;
      const downloadLink = response?.generatedVideos?.[0]?.video?.uri;
      
      const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!videoRes.ok) throw new Error("Erro no download do vídeo gerado.");

      const videoBlob = await videoRes.blob();
      const videoHash = await hashFile(videoBlob);
      const localUrl = URL.createObjectURL(videoBlob);
      
      const newVersion: ProjectVersion = {
        id: `v-${Date.now()}`,
        label: isMaster ? 'CINEMA MASTER' : `PREVIEW ${selectedScene.versions.length + 1}`,
        createdAt: new Date().toISOString(),
        videoUrl: localUrl,
        prompt: selectedScene.prompt,
        visualSettings: {
          lut: isMaster ? 'GOLDEN' : 'NONE',
          showLetterbox: isMaster,
          showFilmGrain: isMaster,
          showCameraHUD: true,
          vignette: isMaster ? 0.3 : 0,
          chromaticAberration: isMaster,
          blur: 0,
          resolution: isMaster ? '1080p' : '720p',
          upscaleFactor: 1,
          isColorMatched: true,
          interpolationMode: 'SMOOTH_24',
          cameraMovement: selectedScene.visualSettings?.cameraMovement || cameraMovement,
          lens: selectedScene.visualSettings?.lens || lensType,
          lighting: selectedScene.visualSettings?.lighting || lightingStyle
        }
      };

      setScenes(prev => {
         const updated = prev.map(s => s.id === selectedScene.id ? { 
           ...s, 
           videoUrl: localUrl, 
           versions: [...s.versions, newVersion],
           activeVersionId: newVersion.id,
           status: isMaster ? SceneStatus.MASTERED : SceneStatus.INTERNAL_REVIEW
         } : s);
         const found = updated.find(s => s.id === selectedScene.id);
         if (found) setSelectedScene(found);
         return updated;
      });

      setVideoState({ isGenerating: false, status: 'completed', videoUrl: localUrl, aspectRatio });
      addAuditLog(`Renderização concluída: ${videoHash.substring(0,8)}`, AuditEventType.VIDEO_RENDER_COMPLETED);
      setUsage(prev => ({ ...prev, totalGenerations: prev.totalGenerations + 1, estimatedUSD: prev.estimatedUSD + (isMaster ? 1.80 : 0.40) }));
    } catch (error: any) {
      setVideoState({ isGenerating: false, status: 'error', error: error.message, aspectRatio });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f1a] text-white">
      <Header onOpenAdmin={() => setIsAdminOpen(true)} />
      <main className="flex-1 max-w-[1700px] mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        <div className="lg:col-span-3 flex flex-col gap-6 overflow-hidden">
           <section className="bg-slate-900/40 border border-white/5 rounded-3xl p-4 shadow-xl flex flex-col h-full">
              <div className="flex bg-black/40 p-1 rounded-2xl mb-5 border border-white/5">
                {(['SCENES', 'ROTEIRO', 'OSC', 'BRAND', 'COLLAB'] as PanelTab[]).map(t => (
                  <button key={t} onClick={() => setActiveTab(t)} className={`flex-1 py-2 text-[8px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === t ? 'bg-[#D4AF37] text-[#1A2B4C]' : 'text-slate-500 hover:text-white'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                {activeTab === 'SCENES' && (
                  <div className="space-y-3">
                     <div className="p-4 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-2xl mb-4">
                        <h4 className="text-[10px] font-black text-[#D4AF37] uppercase mb-3">Direção Ativa (Toolbox)</h4>
                        <div className="space-y-4">
                           <div>
                              <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Movimento de Câmera</p>
                              <select value={cameraMovement} onChange={(e) => setCameraMovement(e.target.value as CameraMovement)} className="w-full bg-black/40 border border-white/10 rounded-lg text-[9px] p-2 text-white">
                                 <option value="STATIC">Estática (Tripé)</option>
                                 <option value="DOLLY_IN">Dolly In (Aproximação)</option>
                                 <option value="PAN_LEFT">Panorâmica Esquerda</option>
                                 <option value="TILT_UP">Tilt Up (Heroico)</option>
                                 <option value="CRANE_SHOT">Grua (Amplo)</option>
                                 <option value="HANDHELD_SHAKY">Handheld (Realista)</option>
                                 <option value="DRONE_ORBIT">Drone Orbit (DCO)</option>
                              </select>
                           </div>
                           <div>
                              <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Estilo de Iluminação</p>
                              <select value={lightingStyle} onChange={(e) => setLightingStyle(e.target.value as LightingStyle)} className="w-full bg-black/40 border border-white/10 rounded-lg text-[9px] p-2 text-white">
                                 <option value="NATURAL">Luz Natural</option>
                                 <option value="GOLDEN_HOUR">Golden Hour (Emocional)</option>
                                 <option value="HIGH_KEY">High Key (Limpo/Clínico)</option>
                                 <option value="NOIR_CONTRAST">Noir Contrast (Dramático)</option>
                                 <option value="SOFT_REMBRANDT">Rembrandt (Clássico)</option>
                              </select>
                           </div>
                           <div>
                              <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Ótica / Lente</p>
                              <select value={lensType} onChange={(e) => setLensType(e.target.value as LensType)} className="w-full bg-black/40 border border-white/10 rounded-lg text-[9px] p-2 text-white">
                                 <option value="35MM_PRIME">35mm Prime (Padrão)</option>
                                 <option value="ANAMORPHIC">Anamórfica (Cinemascópio)</option>
                                 <option value="WIDE_14MM">Grande Angular 14mm</option>
                                 <option value="TELEPHOTO_85MM">Telefoto 85mm (Retrato)</option>
                                 <option value="MACRO">Macro (Detalhes)</option>
                              </select>
                           </div>
                        </div>
                     </div>
                     {scenes.map(s => <SceneCard key={s.id} scene={s} isSelected={selectedScene.id === s.id} onSelect={setSelectedScene} />)}
                  </div>
                )}
                {activeTab === 'ROTEIRO' && <ScriptPanel onAnalyze={analyzeScript} onApplyTakes={(takes) => { setScenes(takes.map((t: any, i: number) => ({ ...t, id: `take-${Date.now()}-${i}`, status: SceneStatus.DRAFT, comments: [], versions: [], activeVersionId: '' }))); setActiveTab('SCENES'); }} />}
                {activeTab === 'OSC' && <OSCPanel projectType={projectType} evidences={evidences} auditLogs={auditLogs} brandKit={brandKit} onUpdateProjectType={setProjectType} onAddEvidence={(ev) => setEvidences([ev as Evidence, ...evidences])} onInsertInTimeline={(ev) => updateSceneProperty(selectedScene.id, 'evidenceId', ev.id)} onExportProvenance={() => setIsDossierOpen(true)} />}
                {activeTab === 'BRAND' && <BrandKitPanel brandKit={brandKit} assets={assets} onUpdateBrand={(kit) => setBrandKit({...brandKit, ...kit})} onRemoveAsset={(id) => setAssets(assets.filter(a => a.id !== id))} />}
                {activeTab === 'COLLAB' && <CollaborationPanel scene={selectedScene} currentTime={currentTime} onAddComment={(text, t, ann) => updateSceneProperty(selectedScene.id, 'comments', [...selectedScene.comments, { id: Date.now().toString(), author: 'Diretor IA', text, timestamp: t, createdAt: new Date().toISOString(), isResolved: false, annotation: ann, versionId: selectedScene.activeVersionId }])} onResolveComment={() => {}} onUpdateStatus={(s) => updateSceneProperty(selectedScene.id, 'status', s)} onSeek={(t) => videoPreviewRef.current?.seekTo(t)} onToggleAnnotate={() => setIsAnnotating(!isAnnotating)} isAnnotating={isAnnotating} />}
              </div>
           </section>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
           <section className="bg-slate-900/60 border border-white/5 rounded-3xl p-6 shadow-2xl relative">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${videoState.isGenerating ? 'bg-red-500 animate-pulse' : 'bg-cyan-500'}`}></div>
                  <h2 className="text-[10px] font-black uppercase tracking-[0.2em]">STUDIO_GEN_CINEMA &bull; VEO 3.1</h2>
                </div>
              </div>
              <VideoPreview ref={videoPreviewRef} state={videoState} activeScene={selectedScene} onTimeUpdate={setCurrentTime} isAnnotating={isAnnotating} />
              <div className="mt-8 flex justify-center items-center gap-6">
                <button onClick={() => generateVideo(false)} disabled={videoState.isGenerating} className="px-6 py-4 bg-slate-800 text-white rounded-2xl font-black text-[10px] uppercase border border-white/10 disabled:opacity-50">Draft (Fast)</button>
                <button onClick={() => generateVideo(true)} disabled={videoState.isGenerating} className="px-10 py-5 bg-[#D4AF37] text-[#1A2B4C] rounded-2xl font-black text-[12px] uppercase tracking-[0.4em] shadow-xl hover:scale-105 transition-all disabled:opacity-50">PRODUZIR VIDEO_HELENA MASTER</button>
              </div>
           </section>
           <Timeline scenes={scenes} selectedScene={selectedScene} currentTime={currentTime} onSelectScene={setSelectedScene} onSeek={(t) => videoPreviewRef.current?.seekTo(t)} />
        </div>

        <div className="lg:col-span-3 flex flex-col gap-6">
           <Dashboard stats={usage} />
           <VisualMonitor />
           <div className="bg-black/60 border border-[#D4AF37]/20 p-4 rounded-3xl shadow-xl">
              <button onClick={() => setIsDossierOpen(true)} className="w-full py-3 bg-[#1A2B4C] border border-[#D4AF37]/40 text-[#D4AF37] rounded-xl font-black text-[9px] uppercase tracking-[0.2em]">Dossiê de Transparência</button>
           </div>
        </div>
      </main>

      <DossierModal isOpen={isDossierOpen} onClose={() => setIsDossierOpen(false)} auditLogs={auditLogs} evidences={evidences} brandKit={brandKit} scenes={scenes} onExportProvenance={() => {}} />
      <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
    </div>
  );
}

export default App;
