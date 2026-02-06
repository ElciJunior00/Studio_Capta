
import React from 'react';
import { UsageStats } from '../types';

interface DashboardProps {
  stats: UsageStats;
}

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-slate-900/80 border border-white/10 p-4 rounded-2xl shadow-lg backdrop-blur-md">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Total de Takes</p>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-montserrat font-black text-white">{stats.totalGenerations}</span>
          <span className="text-[10px] text-[#D4AF37] mb-1 font-bold">PRODUÇÕES</span>
        </div>
      </div>
      
      <div className="bg-slate-900/80 border border-white/10 p-4 rounded-2xl shadow-lg backdrop-blur-md">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Tokens Consumidos</p>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-montserrat font-black text-white">{stats.totalTokens.toLocaleString()}</span>
          <span className="text-[10px] text-[#D4AF37] mb-1 font-bold">ESTIMADOS</span>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-[#D4AF37]/30 p-4 rounded-2xl shadow-lg backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
           <svg className="w-12 h-12 text-[#D4AF37]" fill="currentColor" viewBox="0 0 20 20"><path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.242.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.692C6.603 6.242 6 7.01 6 8c0 1.09.598 1.965 1.325 2.448a4.535 4.535 0 001.675.692V13h-.092a1 1 0 100 2H10v.092a4.535 4.535 0 001.676-.692c.722-.483 1.324-1.251 1.324-2.241 0-1.09-.598-1.965-1.325-2.448a4.535 4.535 0 00-1.675-.692V7H11a1 1 0 100-2z" clipRule="evenodd" /></svg>
        </div>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Custo Estimado (USD)</p>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-montserrat font-black text-[#D4AF37]">$ {stats.estimatedUSD.toFixed(2)}</span>
          <span className="text-[10px] text-slate-400 mb-1 font-mono">VEO 3.1 RATE</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
