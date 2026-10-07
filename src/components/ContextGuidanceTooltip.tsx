import React, { useState } from 'react';
import { HelpCircle, X, ChevronRight, Sparkles } from 'lucide-react';
import { FITNESS_TERMS, FitnessGlossaryTerm } from './HowToUseView';

interface Props {
  termId: string;
  className?: string;
  children?: React.ReactNode;
}

export const ContextGuidanceTooltip: React.FC<Props> = ({ termId, className = '', children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const termData = FITNESS_TERMS.find((t) => t.id === termId);

  if (!termData) return <>{children}</>;

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {children}
      <button
        type="button"
        aria-label={`What does ${termData.term} mean?`}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="w-4 h-4 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-emerald-400 border border-neutral-700 inline-flex items-center justify-center transition-colors focus:outline-none"
        title={`Learn about ${termData.term}`}
      >
        <HelpCircle className="w-2.5 h-2.5" />
      </button>

      {isOpen && (
        <span
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setIsOpen(false)}
        >
          <span
            className="relative w-full max-w-sm bg-neutral-900 border border-neutral-700 rounded-2xl p-5 shadow-2xl text-left block text-neutral-100"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="flex items-start justify-between gap-2 pb-3 border-b border-neutral-800">
              <span className="block">
                <span className="text-[10px] uppercase font-mono text-emerald-400 font-semibold block">
                  Fitness Guidance
                </span>
                <span className="text-sm font-bold text-white block mt-0.5">
                  {termData.term}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800"
              >
                <X className="w-4 h-4" />
              </button>
            </span>

            <span className="text-xs text-emerald-300 font-medium mt-2.5 block">
              {termData.shortDesc}
            </span>

            <span className="text-xs text-neutral-300 mt-2 leading-relaxed block">
              {termData.simpleExplanation}
            </span>

            <span className="mt-3 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 block text-[11px] text-neutral-400">
              <strong className="text-neutral-200">Example: </strong>
              {termData.practicalExample}
            </span>

            <span className="pt-3 border-t border-neutral-800 mt-3 flex justify-end block">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-white"
              >
                Got it
              </button>
            </span>
          </span>
        </span>
      )}
    </span>
  );
};
