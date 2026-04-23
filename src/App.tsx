import { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FridgeCapture } from './components/FridgeCapture';
import { RecipeGrid } from './components/RecipeGrid';
import { ShoppingList } from './components/ShoppingList';
import { StepByStepMode } from './components/StepByStepMode';
import { analyzeFridgeImage, generateRecipes, Recipe, Ingredient } from './services/geminiService';
import { DietaryPreference } from './types';
import { AnimatePresence, motion } from 'motion/react';
import { Search, Sparkles, ChefHat } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'recipes' | 'shopping' | 'capture'>('capture');
  const [selectedDiets, setSelectedDiets] = useState<DietaryPreference[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<string[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleDietToggle = (diet: DietaryPreference) => {
    setSelectedDiets(prev => 
      prev.includes(diet) ? prev.filter(d => d !== diet) : [...prev, diet]
    );
  };

  const handleCapture = async (base64Image: string) => {
    setIsProcessing(true);
    try {
      const identifiedIngredients = await analyzeFridgeImage(base64Image);
      setIngredients(identifiedIngredients);
      
      const newRecipes = await generateRecipes(
        identifiedIngredients.map(i => i.name),
        selectedDiets
      );
      setRecipes(newRecipes);
      setActiveTab('recipes');
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const addToShoppingList = (item: string) => {
    if (!shoppingList.includes(item)) {
      setShoppingList(prev => [...prev, item]);
    }
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter(recipe => 
      recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      recipe.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [recipes, searchQuery]);

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <Header onScanClick={() => setActiveTab('capture')} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab}
          selectedDiets={selectedDiets}
          onDietToggle={handleDietToggle}
        />

        <main className="flex-1 min-w-0 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'capture' && (
              <motion.div
                key="capture"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <FridgeCapture onCapture={handleCapture} isProcessing={isProcessing} />
              </motion.div>
            )}

            {activeTab === 'recipes' && (
              <motion.div
                key="recipes"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="p-12 pb-0">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                      <h2 className="text-3xl font-bold text-slate-800 tracking-tight mb-2">Suggested Recipes</h2>
                      <p className="text-slate-500 font-medium">{ingredients.length} ingredients detected in Fridge</p>
                    </div>
                    
                    <div className="relative group max-w-md w-full">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
                      <input 
                        type="text" 
                        placeholder="Search recipes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {ingredients.length > 0 && (
                    <div className="mb-12">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles size={16} className="text-emerald-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Stock Identified</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ingredients.map(ing => (
                          <span key={ing.name} className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold">
                            {ing.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {filteredRecipes.length > 0 ? (
                  <RecipeGrid 
                    recipes={filteredRecipes} 
                    onSelectRecipe={setSelectedRecipe}
                    onAddToShoppingList={addToShoppingList}
                    shoppingList={shoppingList}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-20 text-center">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6">
                      <ChefHat size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">No recipes found</h3>
                    <p className="text-slate-500 max-w-sm">Capture your fridge or adjust your search to find the perfect meal suggestions.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'shopping' && (
              <motion.div
                key="shopping"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ShoppingList 
                  items={shoppingList} 
                  onRemove={(item) => setShoppingList(prev => prev.filter(i => i !== item))}
                  onClear={() => setShoppingList([])}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {selectedRecipe && (
              <StepByStepMode 
                recipe={selectedRecipe} 
                onClose={() => setSelectedRecipe(null)} 
              />
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}


