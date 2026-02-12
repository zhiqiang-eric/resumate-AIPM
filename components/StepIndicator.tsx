import React from 'react';
import { AppStep, Language } from '../types';
import { translations } from '../utils/translations';
import { CheckCircle2, Circle } from 'lucide-react';

interface Props {
  currentStep: AppStep;
  language: Language;
}

export const StepIndicator: React.FC<Props> = ({ currentStep, language }) => {
  const t = translations[language].steps;

  const steps = [
    { id: AppStep.UPLOAD, label: t.upload },
    { id: AppStep.ANALYZING, label: t.analyzing },
    { id: AppStep.RESULTS, label: t.results },
    { id: AppStep.OPTIMIZING, label: t.optimizing },
    { id: AppStep.FINAL, label: t.final },
  ];

  const getStepStatus = (stepId: AppStep, index: number) => {
    const currentIndex = steps.findIndex(s => s.id === currentStep);
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="w-full py-6 flex items-center justify-center">
      <div className="flex items-center space-x-2 md:space-x-4">
        {steps.map((step, index) => {
          const status = getStepStatus(step.id, index);
          return (
            <div key={step.id} className="flex items-center">
              <div className={`flex items-center space-x-2 ${
                status === 'completed' ? 'text-green-400' : 
                status === 'current' ? 'text-blue-400' : 'text-slate-600'
              }`}>
                {status === 'completed' ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <Circle size={20} fill={status === 'current' ? "currentColor" : "none"} className={status === 'current' ? "animate-pulse" : ""} />
                )}
                <span className={`hidden md:block text-sm font-medium ${status === 'pending' && 'opacity-50'}`}>
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-8 h-0.5 mx-2 md:mx-4 ${
                  status === 'completed' ? 'bg-green-900/50' : 'bg-slate-800'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};