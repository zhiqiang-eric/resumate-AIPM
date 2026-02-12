import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../utils/translations';

interface Props {
  mode: 'analyzing' | 'optimizing';
  language: Language;
}

export const LoadingState: React.FC<Props> = ({ mode, language }) => {
  const [tipIndex, setTipIndex] = useState(0);
  const t = translations[language].loading;

  const tips = mode === 'analyzing' ? t.analyzeTips : t.optimizeTips;

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % tips.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [tips.length]);

  return (
    <div className="flex flex-col items-center justify-center h-64 space-y-8 animate-in fade-in duration-500">
      <div className="relative">
        <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
        <Loader2 className="w-16 h-16 text-blue-400 animate-spin relative z-10" />
      </div>
      
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-white">
          {mode === 'analyzing' ? t.analyzing : t.optimizing}
        </h3>
        <div className="h-6 overflow-hidden relative">
          <p key={tipIndex} className="text-slate-400 text-sm animate-in slide-in-from-bottom-2 fade-in duration-300 absolute w-full left-0 right-0">
            {tips[tipIndex]}
          </p>
        </div>
      </div>
    </div>
  );
};