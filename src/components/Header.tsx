import React from 'react';
import { ChefHat, Camera, User } from 'lucide-react';

interface HeaderProps {
  onScanClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onScanClick }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-10">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
          <ChefHat size={20} />
        </div>
        <span className="font-bold text-xl tracking-tight uppercase text-slate-800">CulinaryAI</span>
      </div>
      <div className="flex items-center gap-4">
        <button 
          onClick={onScanClick}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors active:scale-95"
        >
          <Camera size={16} />
          Scan Fridge
        </button>
        <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-inner flex items-center justify-center text-slate-400">
          <User size={20} />
        </div>
      </div>
    </header>
  );
};
