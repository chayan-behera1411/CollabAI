import React, { useState, useRef } from 'react';
import { FileCode, Users, GitBranch, Bug, Plus, Trash2, FileText, FileUp, FolderUp } from 'lucide-react';

export default function Sidebar({
    files = {},
    activeFileName,
    onSelectFile,
    onCreateFile,
    onDeleteFile,
    onImportFiles,
}) {
    const [explorerOpen, setExplorerOpen] = useState(true);
    // Controls whether the inline "new file" input box is visible
    const [isCreating, setIsCreating] = useState(false);
    // Stores what the user is typing into the new file input box
    const [newFileName, setNewFileName] = useState('');
    //Refs to click the hidden native file & folder inputs
    const fileInputRef = useRef(null);
    const folderInputRef = useRef(null);

    //Passes selected FileList up to Workspace.jsx and resets the input to re-selecting the same file works
    const handleFileSelection = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            onImportFiles?.(e.target.files);
        }
        e.target.value = ''; //Reset input value so the same file can be imported again later
    };
    // Convert files dictionary object into an array so we can .map() over it
    const fileList = Object.values(files);

    // Handles pressing Enter inside the new file input box
    const handleCreateSubmit = (e) => {
        e.preventDefault(); //Prevents page reload on form submit

        // If user submitted empty spaces, just close the input
        if (!newFileName.trim()) {
            setIsCreating(false);
            return;
        }
        // Ask Workspace.jsx to create the file; returns true if valid & non-duplicate
        const created = onCreateFile?.(newFileName);
        if (created) {
            setNewFileName('');
            setIsCreating(false);
        }
    };

    return (
        // Outer horizontal flex row placing the Icon Bar and Explorer Drawer side-by-side
        <div className="flex h-full shrink-0">
            {/* Your existing Activity Bar */}
            <aside className="w-12 bg-black border-r border-[#00FF41]/20 flex flex-col items-center py-4 gap-6 shrink-0">
                <FileCode
                    onClick={() => setExplorerOpen((prev) => !prev)}
                    className={`w-5 h-5 cursor-pointer transition-colors ${explorerOpen ? 'text-[#00FF41]' : 'text-zinc-500 hover:text-white'
                        }`}
                />
                <Users className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
                <GitBranch className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
                <Bug className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
            </aside>

            {/* Collapsible Explorer Drawer (only mounts when explorerOpen is true) */}
            {explorerOpen && (
                <div className="w-52 bg-[#09090b] border-r border-[#00FF41]/20 flex flex-col select-none">
                    {/* Header + Action Buttons (New File, Import Files, Import Folder) */}
                    <div className="h-10 px-3 border-b border-zinc-800/80 flex items-center justify-between">
                        <span className="text-[11px] font-semibold tracking-wider uppercase text-zinc-400">
                            Explorer
                        </span>
                        <div className="flex items-center gap-0.5">
                            <button
                                onClick={() => setIsCreating(true)}
                                title="New File"
                                className="p-1 text-zinc-400 hover:text-[#00FF41] hover:bg-zinc-800/70 rounded transition cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                title="Import Files"
                                className="p-1 text-zinc-400 hover:text-[#00FF41] hover:bg-zinc-800/70 rounded transition cursor-pointer"
                            >
                                <FileUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => folderInputRef.current?.click()}
                                title="Import Folder"
                                className="p-1 text-zinc-400 hover:text-[#00FF41] hover:bg-zinc-800/70 rounded transition cursor-pointer"
                            >
                                <FolderUp className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                    {/* Hidde Native File & Folder Pickers */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileSelection}
                        className="hidden"
                    />
                    <input
                        ref={folderInputRef}
                        type="file"
                        webkitdirectory="true"
                        directory="true"
                        multiple
                        onChange={handleFileSelection}
                        className="hidden"
                    />

                    {/* Inline New File Input (appears only after clicking '+') */}
                    {isCreating && (
                        <form onSubmit={handleCreateSubmit} className="px-2 pt-2">
                            <input
                                type="text"
                                autoFocus
                                value={newFileName}
                                onChange={(e) => setNewFileName(e.target.value)}
                                onBlur={() => setIsCreating(false)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                        setIsCreating(false);
                                        setNewFileName('');
                                    }
                                }}
                                placeholder="e.g. helper.js"
                                className="w-full px-2 py-1 text-xs bg-zinc-900 border border-[#00FF41]/60 rounded text-white focus:outline-none"
                            />
                        </form>
                    )}

                    {/* Scrollable File List */}
                    <div className="flex-1 overflow-y-auto py-2 space-y-0.5">
                        {fileList.map((file) => {
                            const isActive = file.name === activeFileName;
                            return (
                                <div
                                    key={file.name}
                                    onClick={() => onSelectFile?.(file.name)}
                                    className={`group flex items-center justify-between px-3 py-1.5 text-xs cursor-pointer transition-colors ${isActive
                                        ? 'bg-[#00FF41]/10 text-[#00FF41] border-l-2 border-[#00FF41]'
                                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/70 border-l-2 border-transparent'
                                        }`}
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="w-3.5 h-3.5 shrink-0 opacity-80" />
                                        <span className="truncate">{file.name}</span>
                                    </div>

                                    {fileList.length > 1 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDeleteFile?.(file.name);
                                            }}
                                            title="Delete File"
                                            className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 p-0.5 transition cursor-pointer"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
