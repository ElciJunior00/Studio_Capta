
import React from 'react';

interface HeaderProps {
  onOpenAdmin: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenAdmin }) => {
  return (
    <header className="bg-[#1A2B4C] border-b border-[#D4AF37]/30 py-4 px-6 flex justify-between items-center sticky top-0 z-50 shadow-2xl">
      <div className="flex items-center gap-3">
        <div className="bg-[#D4AF37] p-2 rounded-lg shadow-lg">
          <svg className="w-6 h-6 text-[#1A2B4C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-montserrat font-bold tracking-tight text-white uppercase">Capta & Presta <span className="text-[#D4AF37]">OSC Studio</span></h1>
          <div className="flex items-center gap-2 mt-0.5">
             <p className="text-[10px] text-[#D4AF37] font-black tracking-widest uppercase">Governança & Proveniência</p>
             <span className="px-1.5 py-0.5 bg-green-500/20 text-green-400 text-[6px] font-black rounded uppercase tracking-tighter border border-green-500/30">C2PA + W3C + ICP</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center gap-4 border-r border-white/10 pr-6 mr-2">
           <button 
            onClick={onOpenAdmin}
            className="flex flex-col items-center group transition-all"
           >
              <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest group-hover:text-[#D4AF37]">Admin Panel</p>
              <div className="w-5 h-5 mt-1 text-slate-500 group-hover:text-[#D4AF37]">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
           </button>
           <div className="text-center">
              <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Proveniência</p>
              <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mx-auto mt-1"></div>
           </div>
           <div className="text-center">
              <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest">W3C Credential</p>
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 mx-auto mt-1"></div>
           </div>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-[9px] text-slate-500 font-black uppercase">Perfil Ativo</p>
          <p className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest">Audit Trail Ativo</p>
        </div>
        <div className="flex flex-col items-center">
           <div className="w-10 h-10 rounded-full border-2 border-[#D4AF37] overflow-hidden bg-slate-700 relative shadow-xl">
             <img src="https://picsum.photos/seed/helena/100/100" alt="Helena" />
             <div className="absolute inset-0 bg-cyan-500/10"></div>
           </div>
           <span className="text-[7px] font-black text-cyan-400 mt-1 uppercase">Identidade OK</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
