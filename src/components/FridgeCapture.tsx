import React, { useRef, useState, useCallback } from 'react';
import { Camera, RefreshCcw, Sparkles, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FridgeCaptureProps {
  onCapture: (image: string) => void;
  isProcessing: boolean;
}

export const FridgeCapture: React.FC<FridgeCaptureProps> = ({ onCapture, isProcessing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const reset = () => {
    setCapturedImage(null);
    startCamera();
  };

  const analyze = () => {
    if (capturedImage) {
      // Remove data:image/jpeg;base64, prefix
      const base64 = capturedImage.split(',')[1];
      onCapture(base64);
    }
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="text-center mb-12">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold text-slate-900 mb-4 tracking-tight"
        >
          Snap your fridge.
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-slate-500 text-lg"
        >
          AI will identify your ingredients and suggest perfect meals.
        </motion.p>
      </div>

      <div className="relative aspect-video rounded-[32px] overflow-hidden bg-slate-900 shadow-2xl border-4 border-white">
        <AnimatePresence mode="wait">
          {!capturedImage ? (
            <motion.div 
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-full"
            >
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover grayscale-[0.2] contrast-[1.1]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
              <button 
                onClick={capturePhoto}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 group"
              >
                <div className="w-20 h-20 rounded-full border-4 border-white/50 p-2 transition-transform active:scale-90 group-hover:scale-105">
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-slate-900 shadow-lg">
                    <Camera size={32} />
                  </div>
                </div>
              </button>
              
              <label className="absolute bottom-10 right-10 cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                  <Upload size={20} />
                </div>
              </label>
            </motion.div>
          ) : (
            <motion.div 
              key="preview"
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-full"
            >
              <img src={capturedImage} alt="Captured fridge" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20" />
            </motion.div>
          )}
        </AnimatePresence>

        {isProcessing && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="text-emerald-500 mb-6"
            >
              <Sparkles size={64} />
            </motion.div>
            <p className="text-slate-800 font-bold text-xl animate-pulse">Analyzing Ingredients...</p>
            <p className="text-slate-500 mt-2">Gemini is searching your fridge... 🧊</p>
          </div>
        )}
      </div>

      {capturedImage && !isProcessing && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 flex justify-center gap-6"
        >
          <button 
            onClick={reset}
            className="px-8 py-4 rounded-2xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all flex items-center gap-2 text-sm"
          >
            <RefreshCcw size={18} />
            Retake
          </button>
          <button 
            onClick={analyze}
            className="px-10 py-4 rounded-2xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all flex items-center gap-2 active:scale-95 text-sm"
          >
            <Sparkles size={18} />
            Scan Fridge
          </button>
        </motion.div>
      )}
    </div>
  );
};
