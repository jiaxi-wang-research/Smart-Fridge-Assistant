import React from 'react';
import { ChefHat, ShoppingCart, Filter, Camera, History, Settings } from 'lucide-react';
import { DietaryPreference, DIETARY_OPTIONS } from '../types';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: 'recipes' | 'shopping' | 'capture';
  onTabChange: (tab: 'recipes' | 'shopping' | 'capture') => void;
  selectedDiets: DietaryPreference[];
  onDietToggle: (diet: DietaryPreference) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  selectedDiets,
  onDietToggle
}) => {
  return (
    <aside className="w-64 border-r border-slate-200 bg-white p-6 flex flex-col gap-8 shrink-0 h-full">
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Navigation</h3>
        <nav className="space-y-1">
          <NavItem 
            icon={<Camera size={18} />} 
            label="Fridge Capture" 
            isActive={activeTab === 'capture'} 
            onClick={() => onTabChange('capture')} 
          />
          <NavItem 
            icon={<ChefHat size={18} />} 
            label="Recipes" 
            isActive={activeTab === 'recipes'} 
            onClick={() => onTabChange('recipes')} 
          />
          <NavItem 
            icon={<ShoppingCart size={18} />} 
            label="Shopping List" 
            isActive={activeTab === 'shopping'} 
            onClick={() => onTabChange('shopping')} 
          />
        </nav>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Dietary Restrictions</h3>
        <div className="space-y-3">
          {DIETARY_OPTIONS.map((diet) => (
            <label 
              key={diet} 
              className="flex items-center gap-3 cursor-pointer group text-sm font-medium text-slate-600"
            >
              <input 
                type="checkbox" 
                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                checked={selectedDiets.includes(diet)}
                onChange={() => onDietToggle(diet)}
              />
              <span className={`transition-colors ${selectedDiets.includes(diet) ? 'text-slate-900 font-bold' : 'group-hover:text-slate-800'}`}>
                {diet}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-auto bg-slate-50 rounded-xl p-4 border border-slate-100">
        <h4 className="text-sm font-bold text-slate-800 mb-2">Support</h4>
        <div className="space-y-2">
          <button className="flex items-center gap-2 text-xs text-slate-500 hover:text-emerald-600 font-semibold transition-colors">
            <History size={14} />
            Recent Scans
          </button>
          <button className="flex items-center gap-2 text-xs text-slate-500 hover:text-emerald-600 font-semibold transition-colors">
            <Settings size={14} />
            Settings
          </button>
        </div>
      </div>
    </aside>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative text-sm font-semibold ${
      isActive 
        ? 'bg-emerald-600 text-white shadow-sm' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <span className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-500'}>
      {icon}
    </span>
    <span>{label}</span>
  </button>
);
