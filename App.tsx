import React, { useState, useEffect, useRef, useCallback } from 'react';
import { tracePythonCode } from './services/geminiService';
import { ExecutionStep, AppStatus } from './types';
import { CodeEditor } from './components/CodeEditor';
import { ControlPanel } from './components/ControlPanel';
import { VariableTable } from './components/VariableTable';
import { Terminal, Box, Play, AlertCircle } from 'lucide-react';

const INITIAL_CODE = `def fibonacci(n):
    if n <= 1:
        return n
    
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b

result = fibonacci(5)
print(f"Fib(5) is {result}")
`;

const App: React.FC = () => {
  const [code, setCode] = useState(INITIAL_CODE);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [steps, setSteps] = useState<ExecutionStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const playbackTimer = useRef<number | null>(null);

  const handleVisualize = async () => {
    if (!code.trim()) return;
    setStatus(AppStatus.LOADING);
    setErrorMsg(null);
    setIsPlaying(false);
    
    try {
      const result = await tracePythonCode(code);
      setSteps(result.steps);
      setCurrentStepIndex(0);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setStatus(AppStatus.ERROR);
      setErrorMsg(err.message || "Failed to trace code execution.");
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setSteps([]);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setErrorMsg(null);
  };

  const nextStep = useCallback(() => {
    setCurrentStepIndex(prev => {
      if (prev < steps.length - 1) return prev + 1;
      setIsPlaying(false); // Stop if at end
      return prev;
    });
  }, [steps.length]);

  const prevStep = () => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1));
  };

  // Playback Loop
  useEffect(() => {
    if (isPlaying) {
      playbackTimer.current = window.setInterval(() => {
        nextStep();
      }, 1000); 
    } else {
      if (playbackTimer.current) {
        clearInterval(playbackTimer.current);
        playbackTimer.current = null;
      }
    }
    return () => {
      if (playbackTimer.current) clearInterval(playbackTimer.current);
    };
  }, [isPlaying, nextStep]);

  const currentStep = steps[currentStepIndex];
  const previousStep = currentStepIndex > 0 ? steps[currentStepIndex - 1] : undefined;

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col overflow-hidden">
      {/* Swiss Header: Bordered, Bold, Grid */}
      <header className="h-16 flex items-center justify-between border-b border-neutral-800 px-6 bg-black z-20 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-white flex items-center justify-center">
             <Box size={20} className="text-black stroke-[3px]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tighter uppercase">
            PyTrace <span className="text-neutral-600 font-normal ml-2 text-sm tracking-wide">INTERNATIONAL</span>
          </h1>
        </div>
        
        <div className="flex items-center">
          {status === AppStatus.IDLE || status === AppStatus.ERROR ? (
            <button
              onClick={handleVisualize}
              disabled={status === AppStatus.LOADING}
              className="h-16 px-8 border-l border-neutral-800 bg-white text-black hover:bg-neutral-200 transition-colors uppercase font-bold text-sm tracking-widest disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {status === AppStatus.LOADING ? 'PROCESSING' : 'RUN TRACE'}
              {!status.includes('LOADING') && <Play size={14} fill="currentColor" />}
            </button>
          ) : (
             <button
              onClick={handleReset}
              className="h-16 px-8 border-l border-neutral-800 text-white hover:bg-neutral-900 transition-colors uppercase font-bold text-sm tracking-widest"
            >
              Edit Source
            </button>
          )}
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Column: Code */}
        <div className="flex-1 flex flex-col min-w-0 border-r border-neutral-800 relative">
            {/* Status Overlay */}
            {status === AppStatus.LOADING && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-center p-8">
                 <div className="text-4xl font-black mb-4 animate-pulse">COMPUTING...</div>
                 <div className="w-64 h-1 bg-neutral-800 overflow-hidden">
                    <div className="h-full bg-white animate-progress"></div>
                 </div>
              </div>
            )}
            
            {status === AppStatus.ERROR && errorMsg && (
              <div className="absolute top-0 left-0 right-0 bg-[#FF3B30] text-white p-4 z-30 flex items-center gap-4">
                 <AlertCircle size={24} />
                 <span className="font-bold uppercase tracking-wider">{errorMsg}</span>
              </div>
            )}

            <div className="flex-1 relative bg-black">
               <CodeEditor 
                  code={code} 
                  setCode={setCode} 
                  activeLine={currentStep?.line || null}
                  isEditable={status === AppStatus.IDLE || status === AppStatus.ERROR}
               />
            </div>
            
            {/* Controls are now attached to the code view bottom */}
            {status === AppStatus.SUCCESS && (
              <div className="shrink-0 z-20">
                 <ControlPanel
                  isPlaying={isPlaying}
                  onPlayPause={() => setIsPlaying(!isPlaying)}
                  onNext={nextStep}
                  onPrev={prevStep}
                  onReset={handleReset}
                  currentStep={currentStepIndex}
                  totalSteps={steps.length}
                  disabled={false}
                />
              </div>
            )}
        </div>

        {/* Right Column: Information Grid */}
        <div className="w-full md:w-[450px] flex flex-col bg-black shrink-0">
          
          {/* Explanation Panel - Swiss Typography */}
          <div className="p-6 border-b border-neutral-800 min-h-[160px] flex flex-col justify-between">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">
              System Context
            </h3>
            <p className="text-xl font-medium leading-relaxed">
              {currentStep ? currentStep.explanation : <span className="text-neutral-600">Waiting for input...</span>}
            </p>
          </div>

          {/* Variables Panel */}
          <div className="flex-1 flex flex-col border-b border-neutral-800 min-h-[200px]">
             <div className="px-6 py-3 border-b border-neutral-800 bg-neutral-950 flex justify-between items-center">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  Memory Stack
                </h3>
             </div>
             <div className="flex-1 relative">
                <div className="absolute inset-0">
                  {currentStep ? (
                    <VariableTable 
                      variables={currentStep.variables} 
                      previousVariables={previousStep?.variables} 
                    />
                  ) : (
                     <div className="h-full flex items-center justify-center text-neutral-800 uppercase tracking-widest text-xs">
                       Empty Stack
                     </div>
                  )}
                </div>
             </div>
          </div>

          {/* Output Panel */}
          <div className="h-1/3 flex flex-col bg-black">
            <div className="px-6 py-3 border-b border-neutral-800 bg-neutral-950 flex items-center gap-2">
              <Terminal size={12} className="text-neutral-500"/>
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Standard Output</span>
            </div>
            <div className="flex-1 p-6 overflow-auto font-mono text-xs leading-relaxed text-[#00FF00]">
              <pre className="whitespace-pre-wrap">
                {currentStep?.output || <span className="text-neutral-800">// output stream empty</span>}
              </pre>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
