import React, { useRef, useEffect } from 'react';
import { OptimizedResume, Language } from '../types';
import { translations } from '../utils/translations';
import { Download, Copy, RefreshCw, Check, Printer, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  result: OptimizedResume;
  onReset: () => void;
  language: Language;
  isStreaming: boolean;
}

export const FinalResult: React.FC<Props> = ({ result, onReset, language, isStreaming }) => {
  const t = translations[language].result;
  const [copied, setCopied] = React.useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom during streaming
  useEffect(() => {
    if (isStreaming && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [result.markdown, isStreaming]);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([result.markdown], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = "optimized-resume.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-5xl mx-auto h-full flex flex-col animate-in fade-in zoom-in-95 duration-500 print:max-w-none print:w-full print:block">
      
      <div className="mb-6 bg-blue-900/20 border border-blue-500/30 p-4 rounded-lg print:hidden transition-all duration-300">
        <h4 className="text-blue-300 font-semibold mb-1 flex items-center gap-2">
          {t.notesTitle}
          {isStreaming && result.explanation === "" && <Loader2 size={14} className="animate-spin" />}
        </h4>
        <p className="text-blue-200/80 text-sm whitespace-pre-wrap min-h-[20px]">
          {result.explanation}
          {isStreaming && result.explanation === "" && (
             <span className="italic opacity-50 ml-2">Waiting for AI suggestion...</span>
          )}
        </p>
      </div>

      <div className="flex-1 bg-white text-slate-900 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[70vh] print:h-auto print:shadow-none print:rounded-none relative">
        <div className="bg-slate-100 border-b border-slate-200 p-4 flex justify-between items-center print:hidden">
          <div className="flex space-x-2 items-center">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
            {isStreaming && (
              <span className="ml-3 text-xs font-medium text-blue-600 flex items-center gap-2 bg-blue-100 px-2 py-1 rounded-full animate-pulse">
                <Loader2 size={12} className="animate-spin" />
                Generating...
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={handleCopy}
              disabled={isStreaming}
              className={`p-2 rounded-md transition-colors flex items-center gap-2 text-xs font-medium ${isStreaming ? 'text-slate-400 cursor-not-allowed' : 'hover:bg-slate-200 text-slate-600'}`}
            >
              {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
              {copied ? t.copied : t.copy}
            </button>
            <button 
              onClick={handleDownload}
              disabled={isStreaming}
              className={`p-2 rounded-md transition-colors flex items-center gap-2 text-xs font-medium ${isStreaming ? 'text-slate-400 cursor-not-allowed' : 'hover:bg-slate-200 text-slate-600'}`}
            >
              <Download size={16} />
              {t.download}
            </button>
            <button 
              onClick={handlePrint}
              disabled={isStreaming}
              className={`p-2 rounded-md transition-colors flex items-center gap-2 text-xs font-medium border ${isStreaming ? 'border-slate-200 text-slate-400 cursor-not-allowed' : 'hover:bg-blue-100 text-blue-700 border-blue-200'}`}
            >
              <Printer size={16} />
              {t.exportPdf}
            </button>
          </div>
        </div>
        
        <div id="resume-content" ref={contentRef} className="flex-1 overflow-auto p-8 prose prose-slate max-w-none print:p-0 print:overflow-visible scroll-smooth">
          <div className="font-sans text-sm md:text-base print:text-black print:text-[12px] print:leading-normal min-h-[500px]">
             <ReactMarkdown>{result.markdown}</ReactMarkdown>
             {isStreaming && (
               <span className="inline-block w-2 h-4 bg-blue-500 animate-pulse ml-1 align-middle"></span>
             )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center print:hidden">
        <button
          onClick={onReset}
          disabled={isStreaming}
          className={`flex items-center gap-2 transition-colors ${isStreaming ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-white'}`}
        >
          <RefreshCw size={16} />
          {t.startOver}
        </button>
      </div>
    </div>
  );
};