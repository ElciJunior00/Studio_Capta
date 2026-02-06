
import React from 'react';
import { Scene, CaptionTemplate } from '../types';

interface CaptionOverlayProps {
  scene: Scene;
  currentTime: number;
}

const CaptionOverlay: React.FC<CaptionOverlayProps> = ({ scene, currentTime }) => {
  if (!scene.timedCaptions || scene.timedCaptions.length === 0) return null;

  const currentWord = scene.timedCaptions.find(
    c => currentTime >= c.start && currentTime <= c.end && !c.isDeleted
  );

  const template = scene.audioSettings?.captionTemplate || 'DYNAMIC';

  const renderContent = () => {
    if (!currentWord) return null;

    switch (template) {
      case 'NETFLIX':
        return (
          <div className="absolute bottom-12 left-0 right-0 px-8 text-center pointer-events-none">
            <p className="text-white text-lg font-serif drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] opacity-90">
              {currentWord.word}
            </p>
          </div>
        );
      case 'PREMIERE':
        return (
          <div className="absolute bottom-10 left-0 right-0 flex justify-center pointer-events-none">
            <span className="bg-black/80 px-4 py-1.5 text-white font-medium text-sm rounded shadow-lg">
              {currentWord.word}
            </span>
          </div>
        );
      case 'IMPACT':
        return (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-10">
            <h2 className="text-4xl font-black text-[#D4AF37] uppercase tracking-tighter italic text-center leading-none">
              {currentWord.word}
            </h2>
          </div>
        );
      case 'CINEMA_MODERN':
        return (
          <div className="absolute bottom-24 left-0 right-0 flex justify-center pointer-events-none">
            <span className="text-2xl font-black text-white uppercase tracking-[0.3em] drop-shadow-[0_0_10px_rgba(212,175,55,0.8)] border-b-2 border-[#D4AF37] pb-1 animate-in zoom-in duration-100">
              {currentWord.word}
            </span>
          </div>
        );
      case 'DYNAMIC':
      default:
        return (
          <div className="absolute bottom-20 left-0 right-0 flex justify-center pointer-events-none">
            <span 
              key={currentWord.word}
              className="text-4xl font-black text-white uppercase tracking-tight scale-110 animate-in fade-in zoom-in duration-75"
              style={{
                textShadow: '4px 4px 0px #D4AF37, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
              }}
            >
              {currentWord.word}
            </span>
          </div>
        );
    }
  };

  return <>{renderContent()}</>;
};

export default CaptionOverlay;
