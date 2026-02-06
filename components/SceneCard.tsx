
import React from 'react';
import { Scene } from '../types';

interface SceneCardProps {
  scene: Scene;
  isSelected: boolean;
  onSelect: (scene: Scene) => void;
  onDelete?: (id: string) => void;
  disabled?: boolean;
}

const SceneCard: React.FC<SceneCardProps> = ({ scene, isSelected, onSelect, onDelete, disabled }) => {
  return (
    <div className="relative group">
      <button
        onClick={() => onSelect(scene)}
        disabled={disabled}
        className={`w-full relative flex flex-col text-left transition-all duration-300 rounded-xl overflow-hidden border-2 ${
          isSelected 
            ? 'border-[#D4AF37] ring-4 ring-[#D4AF37]/20 bg-[#1A2B4C]' 
            : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/50 backdrop-blur-md rounded text-[10px] font-bold text-[#D4AF37]">
          {scene.timecode}
        </div>
        <div className="p-4 pt-8">
          <h3 className={`font-bold mb-1 text-sm ${isSelected ? 'text-[#D4AF37]' : 'text-white'}`}>
            {scene.title}
          </h3>
          <p className="text-[10px] text-slate-400 line-clamp-2">
            {scene.description}
          </p>
        </div>
        <div className="mt-auto px-4 py-2 bg-black/20 text-[9px] font-mono text-slate-500 flex justify-between">
          <span>ESTILO: {scene.style}</span>
        </div>
      </button>
      
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(scene.id);
          }}
          disabled={disabled}
          className="absolute top-2 right-2 p-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-md transition-all opacity-0 group-hover:opacity-100 disabled:hidden"
          title="Excluir Cena"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default SceneCard;
