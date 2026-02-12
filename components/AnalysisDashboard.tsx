import React from 'react';
import { AnalysisResult, Language } from '../types';
import { translations } from '../utils/translations';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { AlertTriangle, CheckCircle, XCircle, ArrowRight, Sparkles, Loader2, FileText, ArrowLeft, Lightbulb } from 'lucide-react';

interface Props {
  analysis: AnalysisResult;
  onProceed: () => void;
  onAiPmProceed: () => void;
  onBack: () => void;
  language: Language;
  isStreaming?: boolean;
}

export const AnalysisDashboard: React.FC<Props> = ({ analysis, onProceed, onAiPmProceed, onBack, language, isStreaming }) => {
  const t = translations[language].dashboard;
  const scoreValue = analysis.score || 0;
  const scoreData = [{ name: 'Score', value: scoreValue, fill: scoreValue > 70 ? '#4ade80' : scoreValue > 50 ? '#facc15' : '#f87171' }];
  
  // Determine if we show the score card
  const showScore = analysis.score !== undefined && analysis.score !== null;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* Back Button & Header */}
      <div className="flex justify-between items-center">
        <button 
          onClick={onBack}
          className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors"
          disabled={isStreaming}
        >
          <ArrowLeft size={16} />
          {t.backBtn}
        </button>
      </div>

      <div className={`grid grid-cols-1 ${showScore ? 'md:grid-cols-3' : 'md:grid-cols-1'} gap-6`}>
        {/* Score Card - Only show if score exists */}
        {showScore && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center relative backdrop-blur-sm">
            <h3 className="text-slate-400 font-medium mb-4 uppercase tracking-wider text-xs">{t.scoreTitle}</h3>
            <div className="h-48 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="70%" outerRadius="100%" barSize={15} data={scoreData} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar background dataKey="value" cornerRadius={10} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className={`text-5xl font-bold ${scoreValue > 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                  {scoreValue}
                </span>
                <span className="text-slate-500 text-sm mt-1">/ 100</span>
              </div>
            </div>
          </div>
        )}

        {/* Summary Card */}
        <div className={`${showScore ? 'md:col-span-2' : ''} bg-slate-800/50 border border-slate-700 rounded-2xl p-6 backdrop-blur-sm min-h-[200px]`}>
          <h3 className="text-slate-400 font-medium mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
            {t.summaryTitle}
            {isStreaming && !analysis.summary && <Loader2 size={14} className="animate-spin text-blue-400" />}
          </h3>
          <p className="text-slate-200 leading-relaxed text-lg whitespace-pre-wrap">
            {analysis.summary || (isStreaming ? "Analyzing resume content..." : "")}
          </p>
        </div>
      </div>

      {/* Missing Keywords Section with Examples */}
      {analysis.missingKeywords.length > 0 && (
         <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-6">
           <h4 className="text-amber-400 text-sm font-semibold mb-4 flex items-center gap-2 uppercase tracking-wide">
             <AlertTriangle size={16} /> {t.missingKeywords}
           </h4>
           <div className="grid grid-cols-1 gap-3">
             {analysis.missingKeywords.map((item, idx) => (
               <div key={idx} className="bg-slate-900/40 border border-slate-700/50 rounded-lg p-4 flex flex-col md:flex-row md:items-start gap-4 animate-in fade-in slide-in-from-bottom-2">
                 <div className="shrink-0">
                    <span className="inline-block px-3 py-1 rounded-md bg-amber-500/10 text-amber-300 text-sm font-medium border border-amber-500/20 whitespace-nowrap">
                      {item.keyword}
                    </span>
                 </div>
                 {item.example && (
                   <div className="flex gap-2 text-slate-400 text-sm italic items-start">
                     <Lightbulb size={16} className="text-slate-500 shrink-0 mt-0.5" />
                     <span>"{item.example}"</span>
                   </div>
                 )}
               </div>
             ))}
           </div>
         </div>
       )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-6 min-h-[150px]">
          <h3 className="text-green-400 font-medium mb-4 flex items-center gap-2">
            <CheckCircle size={18} /> {t.strengths}
            {isStreaming && analysis.strengths.length === 0 && <Loader2 size={14} className="animate-spin text-green-400/50" />}
          </h3>
          <ul className="space-y-3">
            {analysis.strengths.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-300 text-sm animate-in fade-in slide-in-from-left-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-6 min-h-[150px]">
          <h3 className="text-red-400 font-medium mb-4 flex items-center gap-2">
            <XCircle size={18} /> {t.weaknesses}
            {isStreaming && analysis.weaknesses.length === 0 && <Loader2 size={14} className="animate-spin text-red-400/50" />}
          </h3>
          <ul className="space-y-3">
            {analysis.weaknesses.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-300 text-sm animate-in fade-in slide-in-from-right-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-end pt-6 gap-4 border-t border-slate-800/50">
        {/* Updated Button: Standard Optimization based on Analysis */}
        <button
          onClick={onProceed}
          disabled={isStreaming}
          className={`group relative inline-flex items-center justify-center px-8 py-3 font-semibold text-slate-200 transition-all duration-200 bg-slate-700 border border-slate-600 font-lg rounded-full 
            ${isStreaming ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-600 hover:text-white'}
          `}
        >
          <FileText className="mr-2" size={18} />
          <span>{t.proceedBtn}</span>
        </button>

        <button
          onClick={onAiPmProceed}
          disabled={isStreaming}
          className={`group relative inline-flex items-center justify-center px-8 py-3 font-semibold text-white transition-all duration-200 bg-gradient-to-r from-purple-600 to-indigo-600 font-lg rounded-full 
            ${isStreaming ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_0_20px_rgba(147,51,234,0.5)] hover:scale-105'}
          `}
        >
          <Sparkles className="mr-2" size={20} />
          <span>{t.aiPmBtn}</span>
          <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
        </button>
      </div>
    </div>
  );
};