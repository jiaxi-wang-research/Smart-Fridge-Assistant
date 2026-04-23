import React from 'react';
import { ShoppingBag, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ShoppingListProps {
  items: string[];
  onRemove: (item: string) => void;
  onClear: () => void;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({ items, onRemove, onClear }) => {
  return (
    <div className="max-w-2xl mx-auto p-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight mb-2">Shopping List</h2>
          <p className="text-slate-500 font-medium">{items.length} items to pick up</p>
        </div>
        {items.length > 0 && (
          <button 
            onClick={onClear}
            className="flex items-center gap-2 text-red-500 font-bold text-sm hover:text-red-600 transition-colors"
          >
            <Trash2 size={18} />
            <span>Clear List</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <AnimatePresence mode="popLayout">
          {items.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-20 text-center"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-6">
                <ShoppingBag size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Your list is empty</h3>
              <p className="text-slate-500 text-sm">Scan your fridge or browse recipes to add items.</p>
            </motion.div>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((item, index) => (
                <motion.div 
                  key={item}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-5 flex items-center justify-between group hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-6 h-6 text-slate-200 group-hover:text-emerald-500 transition-colors">
                      <Circle size={22} />
                    </div>
                    <span className="text-base font-bold text-slate-700">{item}</span>
                  </div>
                  <button 
                    onClick={() => onRemove(item)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {items.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 p-6 bg-emerald-600 rounded-2xl text-white shadow-lg shadow-emerald-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <CheckCircle2 size={28} />
            <div>
              <p className="font-bold text-base leading-tight">Ready to shop?</p>
              <p className="text-emerald-100 text-xs">Take your CulinaryAI with you.</p>
            </div>
          </div>
          <button className="px-5 py-2.5 bg-white text-emerald-600 font-bold rounded-xl hover:bg-emerald-50 hover:scale-102 transition-all text-sm">
            Export List
          </button>
        </motion.div>
      )}
    </div>
  );
};
