import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  activeLine: number | null; // 1-based
  isEditable: boolean;
}

const KEYWORDS = new Set([
  'def', 'class', 'return', 'import', 'from', 'if', 'else', 'elif', 
  'for', 'while', 'in', 'print', 'range', 'pass', 'break', 'continue', 
  'and', 'or', 'not', 'is', 'lambda', 'try', 'except', 'finally', 
  'raise', 'with', 'as', 'global', 'nonlocal', 'assert', 'del', 
  'yield', 'async', 'await'
]);

const BUILTINS = new Set([
  'int', 'str', 'float', 'bool', 'list', 'dict', 'set', 'tuple', 
  'len', 'sum', 'max', 'min', 'abs', 'True', 'False', 'None', 'enumerate', 'zip', 'super'
]);

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, setCode, activeLine, isEditable }) => {
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Scroll to active line
  useEffect(() => {
    if (activeLine !== null && lineRefs.current[activeLine - 1]) {
      lineRefs.current[activeLine - 1]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeLine]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newCode = code.substring(0, start) + '    ' + code.substring(end);
      setCode(newCode);
      setTimeout(() => {
        if(e.target instanceof HTMLTextAreaElement) {
           e.target.selectionStart = e.target.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  const lines = code.split('\n');

  // Robust tokenization regex
  // 1. Strings (double or single quoted, handling escaped quotes)
  // 2. Comments (starting with #)
  // 3. Decorators (@word)
  // 4. Numbers
  // 5. Words (Identifiers/Keywords)
  // 6. Punctuation/Operators
  // 7. Whitespace
  const tokenRegex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*|@\w+|\b\d+\.?\d*\b|\b\w+\b|[^\w\s]|\s+)/g;

  return (
    <div className="relative h-full font-mono text-sm md:text-base bg-black border-r border-neutral-800 overflow-hidden group">
      {/* Line Numbers and Highlight Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col">
        {lines.map((line, i) => {
          const lineNumber = i + 1;
          const isActive = activeLine === lineNumber;
          return (
            <div
              key={i}
              ref={(el) => (lineRefs.current[i] = el)}
              className={`flex w-full min-h-[1.5rem] ${isActive ? 'bg-[#1a1a1a]' : ''}`}
            >
              {/* Gutter */}
              <div 
                className={`w-16 flex-shrink-0 text-right pr-4 select-none py-0.5 border-r border-neutral-800 flex items-center justify-end gap-2
                ${isActive ? 'text-white font-bold' : 'text-neutral-600'}`}
              >
                {isActive && <ArrowRight size={14} className="text-[#00FF00] stroke-[3px]" />}
                {lineNumber}
              </div>
              <div className="flex-1"></div> 
            </div>
          );
        })}
      </div>

      {/* Editor / Viewer */}
      {isEditable ? (
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-[#00FF00] resize-none p-0 pl-[4.25rem] leading-6 outline-none z-10 selection:bg-[#00FF00] selection:text-black"
          style={{ lineHeight: '1.5rem', paddingTop: '0', paddingBottom: '0' }}
        />
      ) : null}
      
      {/* Syntax/Text Render Layer */}
      <div 
        className="absolute inset-0 pointer-events-none p-0 pl-[4.25rem] z-0"
        style={{ lineHeight: '1.5rem' }}
      >
        {lines.map((line, i) => {
           const tokens = line.match(tokenRegex) || [];
           return (
            <div key={i} className="whitespace-pre h-6 text-neutral-300">
              {tokens.map((token, j) => {
                let colorClass = 'text-neutral-300';
                
                if (token.startsWith('"') || token.startsWith("'")) {
                  colorClass = 'text-yellow-300'; // Strings
                } else if (token.startsWith('#')) {
                  colorClass = 'text-neutral-500 italic'; // Comments
                } else if (token.startsWith('@')) {
                  colorClass = 'text-yellow-500 font-bold'; // Decorators
                } else if (/^\d/.test(token)) {
                  colorClass = 'text-purple-400'; // Numbers
                } else if (KEYWORDS.has(token)) {
                  colorClass = 'text-pink-500 font-bold'; // Keywords
                } else if (BUILTINS.has(token)) {
                  colorClass = 'text-cyan-400'; // Builtins
                } else if (['+', '-', '*', '/', '%', '=', '==', '!=', '<', '>', '<=', '>=', '(', ')', '[', ']', '{', '}', ':', ','].includes(token.trim())) {
                  colorClass = 'text-neutral-500'; // Operators/Punctuation
                } else if (/^[A-Z][a-zA-Z0-9_]*$/.test(token)) {
                   colorClass = 'text-emerald-400'; // Class names (heuristic: starts with uppercase)
                }

                return <span key={j} className={colorClass}>{token}</span>;
              })}
            </div>
           );
        })}
      </div>
    </div>
  );
};
