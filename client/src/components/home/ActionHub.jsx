import React from 'react';
import { Plus, ArrowRight, Terminal } from 'lucide-react';

export default function ActionHub({
    //function props from parent Home from pages
    handleCreateRoom,
    handleJoinRoom,
    joinInput,
    setJoinInput
}) {
    return (
        // Centered container constraining the width of the hero and action card
        <div className="w-full max-w-md flex flex-col items-center text-center gap-6">

            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-[#00FF41]/30 text-xs text-[#00FF41]">
                <Terminal className="w-3.5 h-3.5" />
                <span>Real-Time Collaborative Workspace</span>
            </div>

            {/* Main Headline & Subtitle */}
            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">
                    Code together, <span className="text-[#00FF41]">zero setup.</span>
                </h1>
                <p className="text-sm text-zinc-400">
                    Spin up an isolated multiplayer room in one click or paste an invite link to jump in.
                </p>
            </div>

            {/* Main Action Card */}
            <div className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5">

                {/* 1. Primary Action: Create New Room */}
                <button
                    onClick={handleCreateRoom}
                    className="w-full py-2.5 px-4 bg-[#00FF41] hover:bg-[#00FF41]/90 text-black font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Create New Workspace</span>
                </button>

                {/* Visual Divider */}
                <div className="relative flex items-center justify-center">
                    <div className="border-t border-zinc-800 w-full"></div>
                    <span className="bg-zinc-950 px-3 text-[11px] uppercase tracking-wider text-zinc-500">
                        or join existing
                    </span>
                    <div className="border-t border-zinc-800 w-full"></div>
                </div>

                {/* 2. Secondary Action: Join via Room ID or Invite URL */}
                <form onSubmit={handleJoinRoom} className="flex gap-2">
                    <input
                        type="text"
                        value={joinInput}
                        onChange={(e) => setJoinInput(e.target.value)}
                        placeholder="Paste Room ID or URL..."
                        className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 focus:border-[#00FF41]/50 focus:outline-none rounded-lg text-sm text-zinc-200 placeholder:text-zinc-600"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[#00FF41] font-medium text-sm rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                    >
                        <span>Join</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </form>

            </div>
        </div>
    );
}