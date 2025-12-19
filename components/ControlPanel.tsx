import React from 'react';
import { Play, Pause, ChevronRight, ChevronLeft, RotateCcw } from 'lucide-react';

interface ControlPanelProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  currentStep: number;
  totalSteps: number;
  disabled: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  onReset,
  currentStep,
  totalSteps,
  disabled
}) => {
  return (
    <div className="flex border-t border-neutral-800 bg-black">
      {/* Reset */}
      <button
        onClick={onReset}
        disabled={disabled}
        className="h-14 w-14 flex items-center justify-center border-r border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        title="Reset"
      >
        <RotateCcw size={18} />
      </button>

      {/* Play/Pause */}
      <button
        onClick={onPlayPause}
        disabled={disabled || currentStep >= totalSteps - 1}
        className="h-14 w-14 flex items-center justify-center border-r border-neutral-800 text-white hover:bg-neutral-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
      </button>

      {/* Prev */}
      <button
        onClick={onPrev}
        disabled={disabled || currentStep === 0}
        className="h-14 flex-1 flex items-center justify-center border-r border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors font-mono text-xs uppercase tracking-widest gap-2"
      >
        <ChevronLeft size={16} />
        <span className="hidden sm:inline">Prev</span>
      </button>

      {/* Next */}
      <button
        onClick={onNext}
        disabled={disabled || currentStep >= totalSteps - 1}
        className="h-14 flex-1 flex items-center justify-center border-r border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900 disabled:opacity-30 disabled:hover:bg-transparent transition-colors font-mono text-xs uppercase tracking-widest gap-2"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight size={16} />
      </button>

      {/* Step Counter */}
      <div className="h-14 px-6 flex items-center justify-center font-mono text-sm bg-neutral-950 text-neutral-500">
        <span className="text-white font-bold mr-1">{totalSteps > 0 ? currentStep + 1 : 0}</span>
        / {totalSteps}
      </div>
    </div>
  );
};
