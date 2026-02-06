
import React, { useState } from 'react';
import { Scene, Comment, SceneStatus, Annotation } from '../types';

interface CollaborationPanelProps {
  scene: Scene;
  currentTime: number;
  onAddComment: (comment: string, timestamp: number, annotation?: Annotation) => void;
  onResolveComment: (commentId: string) => void;
  onUpdateStatus: (status: SceneStatus) => void;
  onSeek: (time: number) => void;
  onToggleAnnotate: () => void;
  isAnnotating: boolean;
}

const CollaborationPanel: React.FC<CollaborationPanelProps> = ({ 
  scene, 
  currentTime, 
  onAddComment, 
  onResolveComment, 
  onUpdateStatus,
  onSeek,
  onToggleAnnotate,
  isAnnotating
}) => {
  const [newComment, setNewComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddComment(newComment, currentTime);
    setNewComment('');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * 24);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: SceneStatus) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-500 text-white border-green-600';
      case 'REJECTED': return 'bg-red-500 text-white border-red-600';
      case 'CLIENT_REVIEW': return 'bg-blue-500 text-white border-blue-600';
      case 'INTERNAL_REVIEW': return 'bg-purple-500 text-white border-purple-600';
      default: return 'bg-yellow-500 text-white border-yellow-600';
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4">
        <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.2em] mb-3">Workflow de Aprovação</h3>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {(['DRAFT', 'INTERNAL_REVIEW', 'CLIENT_REVIEW', 'APPROVED'] as SceneStatus[]).map(s => (
            <button
              key={s}
              onClick={() => onUpdateStatus(s)}
              className={`px-2 py-2 text-[8px] font-black rounded-xl border transition-all ${
                scene.status === s 
                ? getStatusColor(s)
                : 'bg-black/20 border-white/5 text-slate-500 hover:text-white'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="text-[8px] font-bold text-slate-500 flex items-center gap-2">
           <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
           Histórico: Agência aprovou há 2h
        </div>
      </div>

      <div className="flex-1 bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Feed de Colaboração</span>
          <button 
            onClick={onToggleAnnotate}
            className={`px-2 py-1 rounded text-[8px] font-black uppercase transition-all ${isAnnotating ? 'bg-[#D4AF37] text-[#1A2B4C]' : 'bg-white/5 text-[#D4AF37]'}`}
          >
            {isAnnotating ? 'Lápis Ativo' : 'Anotar Frame'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2 mb-4">
          {scene.comments.map(comment => (
            <div 
              key={comment.id} 
              className={`border border-white/5 p-3 rounded-xl transition-all ${comment.isResolved ? 'opacity-40' : 'bg-white/5'}`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-2">
                  <button onClick={() => onSeek(comment.timestamp)} className="text-[#D4AF37] text-[8px] font-mono font-bold">{formatTime(comment.timestamp)}</button>
                  <span className="text-[9px] font-black text-white">{comment.author}</span>
                  {comment.annotation && <span className="w-2 h-2 bg-[#D4AF37] rounded-full" title="Possui anotação visual"></span>}
                </div>
                <button onClick={() => onResolveComment(comment.id)} className="text-[8px] text-slate-500">{comment.isResolved ? 'Resolvido' : 'OK'}</button>
              </div>
              <p className="text-[10px] text-slate-300">{comment.text}</p>
              <div className="mt-1 text-[7px] text-slate-600 uppercase">Versão: {comment.versionId.substring(0,4)}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Feedback..."
            className="w-full bg-black/60 border border-white/10 rounded-xl p-3 pb-8 text-[11px] text-white outline-none h-20 resize-none"
          />
          <button type="submit" className="absolute bottom-2 right-2 bg-[#D4AF37] text-[#1A2B4C] px-3 py-1 rounded-lg text-[9px] font-black uppercase">Postar</button>
        </form>
      </div>
    </div>
  );
};

export default CollaborationPanel;
