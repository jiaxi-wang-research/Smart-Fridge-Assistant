import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Volume2, X, Play, Pause, RotateCcw } from 'lucide-react';
import { Recipe } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface StepByStepModeProps {
  recipe: Recipe;
  onClose: () => void;
}

export const StepByStepMode: React.FC<StepByStepModeProps> = ({ recipe, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [synth, setSynth] = useState<SpeechSynthesis | null>(null);

  useEffect(() => {
    setSynth(window.speechSynthesis);
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = (text: string) => {
    if (!synth) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    synth.speak(utterance);
  };

  const handleNext = () => {
    if (currentStep < recipe.steps.length - 1) {
      setCurrentStep(prev => prev + 1);
      // Auto-read next step if user wants? Or let them trigger.
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      synth?.cancel();
      setIsSpeaking(false);
    } else {
      speak(recipe.steps[currentStep]);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white z-[100] flex flex-col"
    >
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors"
          >
            <X size={24} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight">{recipe.title}</h2>
            <p className="text-sm text-slate-400 font-medium">Step {currentStep + 1} of {recipe.steps.length}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
            onClick={() => setCurrentStep(0)}
            className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-5xl mx-auto w-full">
        <div className="w-full mb-12">
          <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / recipe.steps.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progress</span>
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{Math.round(((currentStep + 1) / recipe.steps.length) * 100)}% Complete</span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div 
            key={currentStep}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="text-center w-full"
          >
             <span className="inline-block px-3 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold uppercase tracking-widest mb-10">
              Active Step
            </span>
            <h3 className="text-4xl md:text-5xl font-serif font-medium text-slate-800 leading-tight md:leading-relaxed max-w-4xl mx-auto">
              "{recipe.steps[currentStep]}"
            </h3>
          </motion.div>
        </AnimatePresence>

        <div className="mt-16">
          <button 
            onClick={toggleSpeech}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl relative ${
              isSpeaking ? 'bg-emerald-600 text-white scale-110' : 'bg-slate-900 text-white hover:bg-emerald-600'
            }`}
          >
            {isSpeaking && (
              <motion.div 
                animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 bg-emerald-500 rounded-full"
              />
            )}
            {isSpeaking ? <Volume2 size={32} /> : <Play size={32} className="ml-1" />}
          </button>
          <div className="flex items-center justify-center gap-2 mt-4 text-emerald-600 font-bold">
            {isSpeaking && <span className="text-[10px] uppercase tracking-tighter animate-pulse text-emerald-600">Reading Aloud...</span>}
            {!isSpeaking && <span className="text-[10px] uppercase tracking-tighter text-slate-400">Speaker Off</span>}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-8 border-t border-slate-100 flex items-center justify-between bg-white">
        <button 
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-slate-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200"
        >
          <ChevronLeft size={20} />
          <span>Previous</span>
        </button>

        <div className="hidden md:flex gap-4">
          {recipe.steps.map((_, idx) => (
            <div 
              key={idx}
              className={`h-1 rounded-full transition-all ${idx === currentStep ? 'w-10 bg-emerald-500' : 'w-4 bg-slate-100'}`}
            />
          ))}
        </div>

        <button 
          onClick={handleNext}
          disabled={currentStep === recipe.steps.length - 1}
          className="flex items-center gap-3 px-10 py-4 rounded-xl font-bold bg-slate-900 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-emerald-600 transition-all shadow-lg active:scale-[0.98]"
        >
          <span>Next Step</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </motion.div>
  );
};
