import React from 'react';
import { Clock, Flame, BarChart2, Plus, Check } from 'lucide-react';
import { Recipe } from '../services/geminiService';
import { motion } from 'motion/react';

interface RecipeGridProps {
  recipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onAddToShoppingList: (ingredient: string) => void;
  shoppingList: string[];
}

export const RecipeGrid: React.FC<RecipeGridProps> = ({ 
  recipes, 
  onSelectRecipe, 
  onAddToShoppingList,
  shoppingList
}) => {
  return (
    <div className="p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {recipes.map((recipe, index) => (
          <RecipeCard 
            key={recipe.id} 
            recipe={recipe} 
            index={index}
            onSelect={() => onSelectRecipe(recipe)}
            onAddToShoppingList={onAddToShoppingList}
            shoppingList={shoppingList}
          />
        ))}
      </div>
    </div>
  );
};

interface RecipeCardProps {
  recipe: Recipe;
  index: number;
  onSelect: () => void;
  onAddToShoppingList: (ingredient: string) => void;
  shoppingList: string[];
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, index, onSelect, onAddToShoppingList, shoppingList }) => {
  const missingCount = recipe.ingredients.filter(i => i.isMissing).length;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md hover:border-emerald-500 transition-all group flex flex-col h-full"
    >
      <div className="h-48 bg-slate-100 relative bg-[url('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80')] bg-cover bg-center">
        <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur rounded-md text-[10px] font-bold text-slate-800 uppercase shadow-sm">
          {missingCount === 0 ? 'Full Match' : `${Math.max(0, 100 - (missingCount * 10))}% Match`}
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-wrap gap-2">
            {recipe.dietaryTags.slice(0, 2).map(tag => (
              <span key={tag} className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                {tag}
              </span>
            ))}
          </div>
          <div className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
            recipe.difficulty === 'Easy' ? 'text-emerald-600' :
            recipe.difficulty === 'Medium' ? 'text-orange-600' :
            'text-red-500'
          }`}>
            <BarChart2 size={12} />
            {recipe.difficulty}
          </div>
        </div>

        <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-emerald-600 transition-colors leading-tight">
          {recipe.title}
        </h3>
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 italic">
          {recipe.description}
        </p>

        <div className="flex items-center gap-4 text-slate-400 text-[11px] font-bold uppercase tracking-tight mb-6">
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-slate-300" />
            <span>{recipe.prepTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Flame size={14} className="text-emerald-300" />
            <span>{recipe.calories} kcal</span>
          </div>
        </div>

        {missingCount > 0 && (
          <div className="mt-auto mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Get Ingredients</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recipe.ingredients.filter(i => i.isMissing).slice(0, 2).map(i => (
                <button
                  key={i.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToShoppingList(i.name);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 border ${
                    shoppingList.includes(i.name) 
                      ? 'bg-emerald-600 border-emerald-600 text-white' 
                      : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-600'
                  }`}
                >
                  {shoppingList.includes(i.name) ? <Check size={10} /> : <Plus size={10} />}
                  {i.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={onSelect}
          className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-sm transition-all active:scale-[0.98] mt-auto"
        >
          View Details
        </button>
      </div>
    </motion.div>
  );
};

