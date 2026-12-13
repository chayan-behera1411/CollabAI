import React from 'react';
import { Code2 } from 'lucide-react';

export default function Navbar({children}) {
    return (
        <header className="h-12 border-b border-[#00FF41]/20 bg-black flex items-center justify-between px-4 shrink-0">
            {/* LEFT : Universal CollabAi Logo */}
            <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#00FF41]" />
                <span className="font-bold text-sm text-[#00FF41]">CollabAI</span>
            </div>

            {/* RIGHT : Dynamic Slot (Renders the avatars passed from Workspace) */}
            <div className="flex items-center gap-4">
                {children}
            </div>
        </header>
    );
}