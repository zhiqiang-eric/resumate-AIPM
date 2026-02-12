import React, { useState, useRef, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../utils/translations';
import { generateInterviewAnswers } from '../services/geminiService';
import { MessageSquare, Briefcase, Sparkles, AlertCircle, Loader2, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  resumeText: string;
  language: Language;
}

export const InterviewPrep: React.FC<Props> = ({ resumeText, language }) => {
  const t = translations[language].interview;
  const [role, setRole] = useState('');
  const [questions, setQuestions] = useState('');
  const [answers, setAnswers] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const resultsRef = useRef<HTMLDivElement>(null);

  // Auto-scroll during streaming
  useEffect(() => {
    if (loading && resultsRef.current) {
      resultsRef.current.scrollTop = resultsRef.current.scrollHeight;
    }
  }, [answers, loading]);

  const handleGenerate = async () => {
    if (!resumeText || !role.trim() || !questions.trim()) return;

    setLoading(true);
    setAnswers('');

    try {
      await generateInterviewAnswers(resumeText, role, questions, language, (text) => {
        setAnswers(text);
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(answers);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row gap-6 h-[calc(100vh-140px)] animate-in fade-in slide-in-from-bottom-4">
      
      {/* Input Section */}
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl flex-1 flex flex-col">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <MessageSquare className="text-purple-400" />
              {t.title}
            </h2>
            <p className="text-slate-400 text-sm mt-2">{t.subtitle}</p>
          </div>

          {!resumeText && (
            <div className="bg-amber-900/20 border border-amber-500/30 p-3 rounded-lg flex items-start gap-2 mb-4">
              <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-200/80 text-xs">{t.noResumeWarning}</p>
            </div>
          )}

          <div className="space-y-4 flex-1 flex flex-col">
            <div>
              <label className="text-slate-300 font-medium text-sm mb-2 block flex items-center gap-2">
                <Briefcase size={14} /> {t.roleLabel}
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={t.rolePlaceholder}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            <div className="flex-1 flex flex-col min-h-[200px]">
              <label className="text-slate-300 font-medium text-sm mb-2 block">
                {t.questionsLabel}
              </label>
              <textarea
                value={questions}
                onChange={(e) => setQuestions(e.target.value)}
                placeholder={t.questionsPlaceholder}
                className="w-full flex-1 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-sm text-slate-200 focus:ring-2 focus:ring-purple-500 outline-none resize-none custom-scrollbar"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !resumeText || !role || !questions}
              className={`
                w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
                ${loading || !resumeText || !role || !questions 
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(147,51,234,0.4)] hover:scale-[1.02]'}
              `}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
              {t.generateBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Output Section */}
      <div className="w-full md:w-2/3 bg-slate-800/30 border border-slate-700/50 rounded-2xl flex flex-col overflow-hidden relative">
        <div className="p-4 border-b border-slate-700/50 bg-slate-800/50 flex justify-between items-center backdrop-blur-sm">
           <h3 className="font-medium text-slate-200">{t.answerTitle}</h3>
           {answers && (
             <button 
               onClick={handleCopy}
               className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
             >
               {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
               {copied ? 'Copied' : 'Copy'}
             </button>
           )}
        </div>
        
        <div ref={resultsRef} className="flex-1 overflow-auto p-8 custom-scrollbar">
          {answers ? (
            <div className="prose prose-invert prose-slate max-w-none">
              <ReactMarkdown>{answers}</ReactMarkdown>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4 opacity-50">
               <Sparkles size={48} strokeWidth={1} />
               <p className="text-sm">Enter questions to generate AI answers</p>
            </div>
          )}
          
          {loading && (
             <div className="flex items-center gap-2 text-purple-400 text-sm mt-4 animate-pulse">
               <Loader2 size={14} className="animate-spin" />
               Generating answers...
             </div>
          )}
        </div>
      </div>
    </div>
  );
};