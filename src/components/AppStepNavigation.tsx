import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LanguageCode } from '../types';
import { t } from '../i18n/languages';

export type AppStep = 'home' | 'discovery' | 'results' | 'dashboard';

interface AppStepNavigationProps {
  currentLanguage: LanguageCode;
  currentStep: AppStep;
  onNavigate: (step: AppStep) => void;
  hasProfileData: boolean;
  evaluatedSchemesCount: number;
  savedSchemesCount: number;
}

export const AppStepNavigation: React.FC<AppStepNavigationProps> = ({
  currentLanguage,
  currentStep,
  onNavigate
}) => {
  const steps: { id: AppStep; number: number; label: string }[] = [
    { id: 'home', number: 1, label: t(currentLanguage, 'stepHome') },
    { id: 'discovery', number: 2, label: t(currentLanguage, 'stepDiscovery') },
    { id: 'results', number: 3, label: t(currentLanguage, 'stepResults') },
    { id: 'dashboard', number: 4, label: t(currentLanguage, 'stepDashboard') }
  ];

  const currentIndex = steps.findIndex(s => s.id === currentStep);

  const handlePrev = () => {
    if (currentIndex > 0) {
      onNavigate(steps[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < steps.length - 1) {
      onNavigate(steps[currentIndex + 1].id);
    }
  };

  return (
    <nav aria-label="Step Navigation" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
        {/* Previous Button */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer shrink-0 ${
            currentIndex === 0
              ? 'opacity-35 cursor-not-allowed text-slate-400 bg-slate-50'
              : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200'
          }`}
          title={t(currentLanguage, 'prevStageTooltip')}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t(currentLanguage, 'previousBtn')}</span>
        </button>

        {/* Stepper Center Indicator */}
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar py-0.5 min-w-0">
          {steps.map((step, idx) => {
            const isActive = step.id === currentStep;
            const isPast = idx < currentIndex;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onNavigate(step.id)}
                className={`min-h-[36px] flex items-center space-x-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#0F2942] text-white shadow-2xs'
                    : isPast
                    ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-emerald-500 text-white'
                      : isPast
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isPast ? '✓' : step.number}
                </span>
                <span className="hidden md:inline">{step.label}</span>
                <span className="md:hidden text-[11px]">{step.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          type="button"
          onClick={handleNext}
          disabled={currentIndex === steps.length - 1}
          className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer shrink-0 ${
            currentIndex === steps.length - 1
              ? 'opacity-35 cursor-not-allowed text-slate-400 bg-slate-50'
              : 'text-white bg-emerald-700 hover:bg-emerald-800 shadow-2xs'
          }`}
          title={t(currentLanguage, 'nextStageTooltip')}
        >
          <span className="hidden sm:inline">{t(currentLanguage, 'nextBtn')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
};
