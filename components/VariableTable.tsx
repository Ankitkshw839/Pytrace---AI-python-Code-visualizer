import React from 'react';

interface VariableTableProps {
  variables: Record<string, string>;
  previousVariables?: Record<string, string>;
}

export const VariableTable: React.FC<VariableTableProps> = ({ variables, previousVariables }) => {
  const keys = Object.keys(variables);

  if (keys.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-neutral-600 bg-black">
        <span className="text-xs uppercase tracking-widest">No Scope Variables</span>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto bg-black">
      <table className="w-full text-left text-sm border-collapse">
        <thead className="bg-neutral-950 text-neutral-500 font-bold uppercase text-[10px] tracking-widest sticky top-0 z-10">
          <tr>
            <th className="px-4 py-3 border-b border-neutral-800 w-1/3">Variable</th>
            <th className="px-4 py-3 border-b border-neutral-800">Value</th>
          </tr>
        </thead>
        <tbody className="font-mono text-xs">
          {keys.map((key) => {
            const value = variables[key];
            const prevValue = previousVariables?.[key];
            const hasChanged = prevValue !== undefined && prevValue !== value;
            const isNew = prevValue === undefined;

            return (
              <tr 
                key={key} 
                className={`group ${hasChanged ? 'bg-white/5' : ''} hover:bg-white/5 transition-colors`}
              >
                <td className="px-4 py-3 border-b border-neutral-900 text-white font-medium border-r border-neutral-900">
                  {key}
                </td>
                <td className="px-4 py-3 border-b border-neutral-900 text-neutral-400 break-all relative">
                  {value}
                  {(hasChanged || isNew) && (
                     <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-[#00FF00]" />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
