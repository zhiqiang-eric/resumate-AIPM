import React, { useState } from 'react';
import { AppStep, AnalysisResult, OptimizedResume, Language, AppMode } from './types';
import { analyzeResume, generateOptimizedResume, generateAiPmResume } from './services/geminiService';
import { translations } from './utils/translations';
import { FileUpload } from './components/FileUpload';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { FinalResult } from './components/FinalResult';
import { StepIndicator } from './components/StepIndicator';
import { LoadingState } from './components/LoadingState';
import { InterviewPrep } from './components/InterviewPrep';
import { Sparkles, Globe, FileText, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.RESUME);
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [language, setLanguage] = useState<Language>('zh');
  const [resumeText, setResumeText] = useState<string>('');
  const [jobDesc, setJobDesc] = useState<string>('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [optimizedResume, setOptimizedResume] = useState<OptimizedResume | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const t = translations[language].app;
  const navT = translations[language].nav;

  const handleAction = async (action: 'analyze' | 'optimize', resume: string, jd: string) => {
    setResumeText(resume);
    setJobDesc(jd);
    setError(null);

    if (action === 'analyze') {
      // Step 1: Set UI to results view instantly
      setStep(AppStep.RESULTS);
      // Initialize with empty structure
      setAnalysis({
        summary: '',
        strengths: [],
        weaknesses: [],
        missingKeywords: [],
        formattingIssues: [],
        score: undefined
      });
      setIsStreaming(true);

      try {
        const result = await analyzeResume(resume, jd, language, (partial) => {
           setAnalysis(prev => ({ ...prev, ...partial }));
        });
        setAnalysis(result);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong during analysis.');
        setStep(AppStep.UPLOAD);
      } finally {
        setIsStreaming(false);
      }
    } else if (action === 'optimize') {
      // Direct optimization triggers streaming
      setStep(AppStep.FINAL);
      setOptimizedResume({ markdown: '', explanation: '' });
      setIsStreaming(true);
      
      try {
        const result = await generateAiPmResume(resume, jd, language, (partial) => {
          setOptimizedResume({ ...partial });
        });
        setOptimizedResume(result);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Something went wrong during optimization.');
        setStep(AppStep.UPLOAD);
      } finally {
        setIsStreaming(false);
      }
    }
  };

  const handleOptimization = async () => {
    if (!analysis) return;
    setStep(AppStep.FINAL);
    setOptimizedResume({ markdown: '', explanation: '' });
    setIsStreaming(true);
    setError(null);

    try {
      const result = await generateOptimizedResume(resumeText, jobDesc, analysis, language, (partial) => {
        setOptimizedResume({ ...partial });
      });
      setOptimizedResume(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong during optimization.');
      setStep(AppStep.RESULTS);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleAiPmOptimization = async () => {
    if (!analysis) return;
    setStep(AppStep.FINAL);
    setOptimizedResume({ markdown: '', explanation: '' });
    setIsStreaming(true);
    setError(null);

    try {
      const result = await generateAiPmResume(resumeText, jobDesc, language, (partial) => {
        setOptimizedResume({ ...partial });
      });
      setOptimizedResume(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Something went wrong during AI PM optimization.');
      setStep(AppStep.RESULTS);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleReset = () => {
    if (isStreaming) return; // Prevent reset during stream
    setStep(AppStep.UPLOAD);
    setResumeText('');
    setJobDesc('');
    setAnalysis(null);
    setOptimizedResume(null);
    setError(null);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-50 selection:bg-blue-500/30 selection:text-blue-200 flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-blue-600 to-purple-600 p-2 rounded-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">{t.title}<span className="text-blue-400">{t.subtitle}</span></span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-700 hover:bg-slate-800 transition-colors text-xs font-medium text-slate-300"
            >
              <Globe size={14} />
              {language === 'en' ? '中文' : 'English'}
            </button>
            <div className="hidden md:block text-xs font-medium text-slate-500 border border-slate-800 px-3 py-1 rounded-full">
              {t.version}
            </div>
          </div>
        </div>
      </nav>

      {/* Mode Switcher */}
      <div className="w-full border-b border-slate-800 bg-[#0f172a]">
        <div className="max-w-7xl mx-auto px-4 flex gap-6">
          <button
            onClick={() => setMode(AppMode.RESUME)}
            className={`py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              mode === AppMode.RESUME 
              ? 'border-blue-500 text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText size={16} />
            {navT.resumeMode}
          </button>
          <button
            onClick={() => setMode(AppMode.INTERVIEW)}
            className={`py-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              mode === AppMode.INTERVIEW 
              ? 'border-purple-500 text-purple-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare size={16} />
            {navT.interviewMode}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        {mode === AppMode.RESUME ? (
          <>
            <div className="step-indicator">
              <StepIndicator currentStep={step} language={language} />
            </div>

            <div className="mt-8 flex-grow flex flex-col">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl mb-8 text-center animate-in slide-in-from-top-4">
                  {error}
                </div>
              )}

              {step === AppStep.UPLOAD && (
                <div className="flex flex-col items-center justify-center flex-grow">
                   <div className="text-center mb-10 max-w-2xl mx-auto">
                     <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-4">
                       {t.heroTitle}
                     </h1>
                     <p className="text-slate-400 text-lg">
                       {t.heroDesc}
                     </p>
                   </div>
                   <FileUpload onAction={handleAction} language={language} />
                </div>
              )}

              {step === AppStep.ANALYZING && <LoadingState mode="analyzing" language={language} />}

              {step === AppStep.RESULTS && analysis && (
                <AnalysisDashboard 
                  analysis={analysis} 
                  onProceed={handleOptimization} 
                  onAiPmProceed={handleAiPmOptimization}
                  onBack={handleReset}
                  language={language}
                  isStreaming={isStreaming} 
                />
              )}

              {step === AppStep.OPTIMIZING && <LoadingState mode="optimizing" language={language} />}

              {step === AppStep.FINAL && optimizedResume && (
                <FinalResult 
                  result={optimizedResume} 
                  onReset={handleReset} 
                  language={language} 
                  isStreaming={isStreaming} 
                />
              )}
            </div>
          </>
        ) : (
          <InterviewPrep resumeText={resumeText} language={language} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 mt-12 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} {t.footer}</p>
      </footer>
    </div>
  );
};

export default App;