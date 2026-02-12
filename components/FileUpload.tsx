import React, { useState, useRef } from 'react';
import { extractTextFromPdf } from '../services/pdfService';
import { Language } from '../types';
import { translations } from '../utils/translations';
import { UploadCloud, FileText, AlertCircle, ArrowRight, X, Sparkles, Search } from 'lucide-react';

interface Props {
  onAction: (action: 'analyze' | 'optimize', resumeText: string, jobDescription: string) => void;
  language: Language;
}

export const FileUpload: React.FC<Props> = ({ onAction, language }) => {
  const t = translations[language].fileUpload;
  const [resumeText, setResumeText] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [jobDesc, setJobDesc] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      if (file.type === 'application/pdf') {
        const text = await extractTextFromPdf(file);
        setResumeText(text);
      } else if (file.type === 'text/plain') {
        const text = await file.text();
        setResumeText(text);
      } else {
        setError(t.errors.unsupported);
        setFileName('');
      }
    } catch (err: any) {
      setError(err.message || t.errors.parseError);
      setFileName('');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = () => {
    if (validateInputs()) {
      onAction('analyze', resumeText, jobDesc);
    }
  };

  const handleDirectOptimize = () => {
    if (validateInputs()) {
      onAction('optimize', resumeText, jobDesc);
    }
  };

  const validateInputs = () => {
    if (!resumeText.trim()) {
      setError(t.errors.noResume);
      return false;
    }
    // JD is now optional
    return true;
  };

  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Left Column: Resume Input */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-slate-300 font-medium text-sm uppercase tracking-wide">{t.resumeLabel}</label>
          <div className="flex space-x-2 bg-slate-800 rounded-lg p-1">
             <button 
                onClick={() => setActiveTab('upload')}
                className={`px-3 py-1 text-xs rounded-md transition-all ${activeTab === 'upload' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
             >
               {t.uploadPdf}
             </button>
             <button 
                onClick={() => setActiveTab('paste')}
                className={`px-3 py-1 text-xs rounded-md transition-all ${activeTab === 'paste' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
             >
               {t.pasteText}
             </button>
          </div>
        </div>

        {activeTab === 'upload' ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all h-64 relative group
              ${error ? 'border-red-500/50 bg-red-500/5' : fileName ? 'border-green-500/50 bg-green-500/5' : 'border-slate-700 hover:border-blue-500 hover:bg-slate-800/50'}
            `}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,.txt" 
              onChange={handleFileChange}
            />
            
            {loading ? (
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
            ) : fileName ? (
              <>
                 <FileText className="w-12 h-12 text-green-400 mb-4 group-hover:scale-110 transition-transform" />
                 <p className="text-green-300 font-medium truncate max-w-[200px]">{fileName}</p>
                 <p className="text-slate-500 text-xs mt-2">{t.dropzoneActive}</p>
              </>
            ) : (
              <>
                <UploadCloud className="w-12 h-12 text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
                <p className="text-slate-300 font-medium">{t.dropzoneInactive}</p>
                <p className="text-slate-500 text-xs mt-2">{t.dropzoneDrag}</p>
              </>
            )}
          </div>
        ) : (
          <div className="h-64 relative">
             <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder={t.resumePlaceholder}
              className="w-full h-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-sm text-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none custom-scrollbar"
             />
             {resumeText && (
               <button 
                 onClick={() => setResumeText('')}
                 className="absolute top-2 right-2 text-slate-500 hover:text-white"
               >
                 <X size={16} />
               </button>
             )}
          </div>
        )}
      </div>

      {/* Right Column: JD Input */}
      <div className="space-y-4">
        <label className="text-slate-300 font-medium text-sm uppercase tracking-wide flex justify-between">
          {t.jdLabel}
          <span className="text-slate-500 text-xs lowercase opacity-70 border border-slate-700 px-2 rounded-full">Optional</span>
        </label>
        <div className="h-64 relative">
          <textarea
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            placeholder={t.jdPlaceholder}
            className="w-full h-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-sm text-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
          />
        </div>
      </div>

      {/* Action Bar */}
      <div className="md:col-span-2 flex flex-col md:flex-row gap-4 items-center justify-center pt-8">
        <div className="w-full md:w-auto flex flex-col items-center">
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm mb-4 bg-red-900/20 px-4 py-2 rounded-full absolute -mt-16">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto items-center">
            {/* Primary Action: Direct Optimize */}
            <button
              onClick={handleDirectOptimize}
              disabled={!resumeText || loading}
              className={`
                w-full md:w-auto group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-lg
                ${(!resumeText || loading) ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:scale-105 hover:shadow-[0_0_30px_rgba(79,70,229,0.4)]'}
              `}
            >
              <Sparkles size={20} className="mr-2" />
              <span>{t.optimizeBtn}</span>
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="text-slate-500 text-sm font-medium">or</div>

            {/* Secondary Action: Analyze */}
            <button
              onClick={handleAnalyze}
              disabled={!resumeText || loading}
              className={`
                w-full md:w-auto group relative inline-flex items-center justify-center px-6 py-3 text-base font-medium text-slate-300 transition-all duration-200 bg-slate-800/50 border border-slate-600 rounded-full 
                ${(!resumeText || loading) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-700 hover:text-white'}
              `}
            >
              <Search size={18} className="mr-2" />
              <span>{t.analyzeBtn}</span>
            </button>
          </div>
          <p className="text-slate-500 text-xs mt-6 opacity-60">{t.footer}</p>
        </div>
      </div>
    </div>
  );
};