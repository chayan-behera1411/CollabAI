import React from 'react';
import { TerminalIcon } from 'lucide-react';

export default function Terminal({ logs = [], clearLogs, executionTime }) {
    return (
        <div className="h-full flex flex-col bg-[#0A0A0A] border-t border-zinc-800 font-mono text-xs text-zinc-400">
            {/* Terminal Header Bar*/}
            <div className="h-8 bg-black border-b border-zinc-800 px-3 flex items-center justify-between shrink-0 overflow-hidden relative">
                <div className="flex items-center gap-4 text-xs font-mono whitespace-nowrap overflow-x-auto no-scrollbar pr-16">
                    <span className="text-[#00FF41] border-b-2 border-[#00FF41] pb-1 cursor-pointer flex items-center gap-1.5 font-semibold shrink-0">
                        <TerminalIcon className="w-3.5 h-3.5" /> Terminal
                    </span>
                    {/* Execution Time Badge */}
                    {executionTime !== null && (
                        <span className="text-[10px] text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 font-mono">
                            Done in <span className="text-emerald-400 font-semibold">{executionTime}ms</span>
                        </span>
                    )}

                    <span className="text-zinc-500 hover:text-zinc-300 pb-1 cursor-pointer shrink-0">Problems (0)</span>
                    <span className="text-zinc-500 hover:text-zinc-300 pb-1 cursor-pointer shrink-0">Output</span>
                    <span className="text-zinc-500 hover:text-zinc-300 pb-1 cursor-pointer shrink-0">Debug Console</span>
                </div>

            {/* Clear logs button */}
                <button
                    onClick={clearLogs}
                    className="absolute right-2 px-2 py-0.5 rounded border border-[#00FF41]/40 text-[#00FF41] bg-[#00FF41]/10 hover:bg-[#00FF41]/20 hover:border-[#00FF41] transition-all text-[11px] font-semibold shrink-0 z-20 shadow-md backdrop-blur-sm"
                    title="Clear Terminal"
                >
                    Clear
                </button>
            </div>

            {/* Terminal Body */}
            <div className="flex-1 p-3 overflow-hidden flex flex-col gap-1 text-xs text-zinc-400">
                <div className="text-zinc-500 truncate">&gt; collab-ai-workspace@1.0.0 dev</div>
                <div className="text-zinc-300 truncate">&gt; vite</div>
                <div className="text-emerald-400 font-bold mt-1 truncate">  VITE v5.2.0 ready in 240 ms</div>
                <div className="text-zinc-400 mt-1 truncate">
                    &nbsp;&nbsp;<span className="text-zinc-500">➜</span> <span className="font-semibold">Local:</span> <span className="text-cyan-400 underline">http://localhost:5173/</span>
                </div>

                {/* Dynamic Logs Output */}
                {logs.length > 0 && (
                    <div className=" mt-3 pt-2 border-t border-zinc-800/60 flex flex-col gap-1">
                        {logs.map((log,index) =>(
                            <div key={index} className="flex items-start gap-2 font-mono">
                                <span className="text-zinc-600 select-none">&gt;</span>
                                <span className={log.type === 'error' ? 'text-red-400 font-medium' : 'text-zinc-200'}>
                                    {log.text}
                                </span>
                            </div>
                        ))}

                    </div>
                )}

                {/* Active Prompt Line */}
                <div className="flex items-center gap-2 mt-2 text-[#00FF41] shrink-0">
                    <span>$</span>
                    <span className="w-2 h-4 bg-[#00FF41] animate-pulse inline-block"></span>
                </div>
            </div>
        </div>
    );
}