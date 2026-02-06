
import React, { useEffect, useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { VideoGenerationState, Scene } from '../types';
import CaptionOverlay from './CaptionOverlay';
import { decodeBase64 } from '../services/gemini';

interface VideoPreviewProps {
  state: VideoGenerationState;
  activeScene?: Scene;
  onTimeUpdate?: (time: number) => void;
  onAddAnnotation?: (annotation: any) => void;
  isAnnotating?: boolean;
}

export interface VideoPreviewHandle {
  seekTo: (time: number) => void;
  getCurrentTime: () => number;
  togglePlay: () => void;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const VideoPreview = forwardRef<VideoPreviewHandle, VideoPreviewProps>(({ 
  state, 
  activeScene, 
  onTimeUpdate,
  onAddAnnotation,
  isAnnotating = false
}, ref) => {
  const [loadingStep, setLoadingStep] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  const loadingMessages = state.isMasterMode 
    ? [
        "Injetando DNA Helena 35mm...",
        "Simulando Lente Anamórfica f/2.8...",
        "Renderizando Grão Cinematográfico Kodak...",
        "Sincronizando Proveniência C2PA...",
        "Refinando Dublagem IA com Gemini 2.5..."
      ]
    : [
        "Preparando Take Helena Draft...",
        "Otimizando Iluminação de Preview...",
        "Validando Consistência de Personagem..."
      ];

  useImperativeHandle(ref, () => ({
    seekTo: (time: number) => {
      if (videoRef.current) videoRef.current.currentTime = time;
    },
    getCurrentTime: () => videoRef.current?.currentTime || 0,
    togglePlay: () => {
      if (videoRef.current) {
        if (videoRef.current.paused) videoRef.current.play();
        else videoRef.current.pause();
      }
    }
  }));

  // Lógica de Áudio TTS
  useEffect(() => {
    const playAudio = async () => {
      if (activeScene?.audioData) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        const ctx = audioContextRef.current;
        const bytes = decodeBase64(activeScene.audioData);
        const buffer = await decodeAudioData(bytes, ctx, 24000, 1);
        
        if (audioSourceRef.current) {
          audioSourceRef.current.stop();
        }
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        
        // Sincroniza com o vídeo se estiver tocando
        if (videoRef.current && !videoRef.current.paused) {
          source.start(0, videoRef.current.currentTime);
        }
        audioSourceRef.current = source;
      }
    };

    playAudio();
    return () => audioSourceRef.current?.stop();
  }, [activeScene?.audioData, activeScene?.videoUrl]);

  useEffect(() => {
    let interval: any;
    if (state.isGenerating) {
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingMessages.length);
      }, state.isMasterMode ? 5000 : 3000);
    }
    return () => clearInterval(interval);
  }, [state.isGenerating, state.isMasterMode, loadingMessages.length]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTimeUpdateInternal = () => {
      setCurrentTime(video.currentTime);
      if (onTimeUpdate) onTimeUpdate(video.currentTime);
    };
    video.addEventListener('timeupdate', onTimeUpdateInternal);
    return () => video.removeEventListener('timeupdate', onTimeUpdateInternal);
  }, [state.videoUrl, activeScene?.videoUrl, onTimeUpdate]);

  if (state.isGenerating) {
    return (
      <div className="w-full aspect-video bg-[#0b0f1a] border-2 border-dashed border-[#D4AF37]/40 rounded-3xl flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <div className="relative w-20 h-20 mb-8">
          <div className="absolute inset-0 border-4 border-[#D4AF37]/10 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-t-[#D4AF37] rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-[#D4AF37]">VEO</div>
        </div>
        <p className="text-[#D4AF37] text-[12px] font-black tracking-[0.4em] text-center uppercase animate-pulse">
          {loadingMessages[loadingStep]}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-black rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10 group relative">
      <video 
        ref={videoRef}
        src={state.videoUrl || activeScene?.videoUrl} 
        controls 
        autoPlay 
        loop 
        muted={!!activeScene?.audioData} // Muta o video se tivermos audio IA externo
        className="w-full h-full object-cover"
      />
      
      {/* Cinema HUD Premium */}
      <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between text-[10px] font-mono text-[#D4AF37]/80 z-30">
          <div className="flex justify-between items-start">
            <div className="flex gap-4">
              <div className="flex gap-2 items-center bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
                <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div>
                HELENA_{state.isMasterMode ? 'MASTER' : 'DRAFT'}
              </div>
              <div className="bg-black/60 px-2 py-1 rounded-md border border-white/10">35MM ANAMORPHIC</div>
              {activeScene?.audioData && <div className="bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded-md border border-cyan-500/30">AI VOICE ACTIVE</div>}
            </div>
            <div className="flex flex-col items-end bg-black/40 p-2 rounded-lg">
               <span className="text-white">SHUTTER: 1/48</span>
               <span className="text-cyan-400">IRIS: T2.8</span>
            </div>
          </div>

          <div className="flex justify-between items-end">
            <div className="flex gap-4">
               <div className={`text-[8px] px-2 py-1 font-black rounded ${activeScene?.status === 'MASTERED' ? 'bg-[#D4AF37] text-[#1A2B4C]' : 'bg-slate-700 text-slate-300'}`}>
                 {activeScene?.status === 'MASTERED' ? 'C2PA SIGNED' : 'UNVERIFIED'}
               </div>
               <div className="bg-black/40 px-2 py-1 rounded">VEO_ENGINE_3.1</div>
            </div>
            <div className="text-right font-black bg-black/60 px-3 py-1 rounded-md border border-white/5">
              TC {new Date(currentTime * 1000).toISOString().substr(11, 8)}:24
            </div>
          </div>
      </div>
      
      {activeScene && <CaptionOverlay scene={activeScene} currentTime={currentTime} />}
    </div>
  );
});

export default VideoPreview;
