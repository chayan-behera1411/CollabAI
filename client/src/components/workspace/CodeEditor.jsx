import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Copy, X } from 'lucide-react';

export default function CodeEditor({
    files = {},
    activeFileName,
    onSelectFile,
    onFileChange,
    onDeleteFile,
    onRun,
}) {
    const editorRef = useRef(null);

    //default code fallback
    //     const defaultCode = `// Welcome to CollabAI Workspace
    // function greetUser() {
    //   console.log("System initialized. Welcome aboard!");
    // }

    // greetUser();`;

    //ref Pointer to latest onRun function State
    const onRunRef = useRef(onRun);

    //Keeps ref updates whenever onRun changes
    useEffect(() => {
        onRunRef.current = onRun;
    }, [onRun]);

    // Grab the active file object (falls back to first file if needed)
    const activeFile = files[activeFileName] || Object.values(files)[0];

    // ---------------------------------------------------------
    // SEGMENT 3: MULTI-TAB LOGIC (handled by Workspace Now)
    // ---------------------------------------------------------
    // // -> when user clicks a tab, two things required
    // const handleTabSwitch = (newFileName) => {
    //     setActiveFileName(newFileName); //sets the new file entered as active file
    //     //tells Workspace.jsx what the new active code is
    //     //so if they click "Run Code", it runs the new tab, not the old one!
    //     if (setCode) {
    //         setCode(files[newFileName].value); //sets new code so old code doesnt run
    //     }
    // }

    // //-> when user types, update local dictionary & the parent
    // const handleEditorChange = (newValue) => {
    //     //1. Update local file Dictionary
    //     setFiles(prevFiles => ({
    //         ...prevFiles,
    //         [activeFileName]: {
    //             ...prevFiles[activeFileName],
    //             value: newValue
    //         }
    //     }));

    //     //2. Keep the execution engine updated
    //     if (setCode) setCode(newValue);
    // }


    // runs automatically when Monaco Editor finishes loading
    const handleEditorMount = (editor, monaco) => {
        // add custom keyboard shortcut: ctrl + enter (Windows) / cmd + enter (macOS)
        editor.addAction({
            id: 'run-code-shortcut',
            label: 'Run Code',
            keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
            run: () => {
                // onRun && onRun(); //calls runCode engine
                if (onRunRef.current) {
                    onRunRef.current();
                }
            }
        });
    }

    //NOT NEEDED ANYMORE ----XXX - HANDLED BY Workspace.jsx NOW (PARENT)-----
    // useEffect(() => {
    //     if (code !== undefined) {
    //         setFiles((prevFiles) => {
    //             //Guard against redundant renders and cursor jumping
    //             if (prevFiles[activeFileName]?.value === code) return prevFiles;
    //             return {
    //                 ...prevFiles,
    //                 [activeFileName]: {
    //                     ...prevFiles[activeFileName],
    //                     value: code
    //                 }
    //             };
    //         });
    //     }
    // }, [code, activeFileName]);


    return (
        <div className="h-full bg-[#18181b] flex flex-col bg-black overflow-hidden min-w-0">

            {/* Tab Bar */}
            <div className="h-10 border-b border-[#00FF41]/20 bg-black flex items-center justify-between px-2 shrink-0 min-w-0">
                <div className="flex items-center gap-1 overflow-hidden min-w-0">
                    {/* SEGMENT 2: DYNAMIC TAB RENDERING */}
                    {Object.values(files).map((file) => (
                        <div
                            key={file.name}
                            onClick={() => onSelectFile?.(file.name)}
                            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-t shrink-0 cursor-pointer transition-colors ${activeFileName === file.name
                                ? "bg-[#0D0D0D] text-[#00FF41] border-t-2 border-[#00FF41]" //Active Tab Styles
                                : "bg-transparent text-zinc-400 hover:text-zinc-200 hover:bg-[#0D0D0D]/50 border-t-2 border-transparent" // Inactive Tab Styles
                                }`}
                        >
                            <span className={`truncate max-w-[100px] ${activeFileName === file.name ? "font-medium" : ""}`}>
                                {file.name}
                            </span>
                            {Object.keys(files).length > 1 && (
                                <X
                                    className="w-3 h-3 text-zinc-500 hover:text-red-400 cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevents Tab from becoming active when clicking close button
                                        onDeleteFile?.(file.name);
                                    }}
                                />
                            )}
                        </div>
                    ))}
                    {/* END OF SEGMENT 2 */}

                    {/* these down here were placeholder tabs */}
                    {/* <div className="flex items-center gap-2 bg-[#0D0D0D] text-xs text-[#00FF41] px-3 py-1.5 rounded-t border-t-2 border-[#00FF41] shrink-0 cursor-pointer">
                        <span className="font-medium truncate max-w-[100px]">App.jsx</span>
                        <X className="w-3 h-3 text-zinc-400 hover:text-white cursor-pointer" />
                    </div>
                    <div className="flex items-center gap-2 bg-transparent text-xs text-zinc-400 hover:text-zinc-200 px-3 py-1.5 shrink-0 cursor-pointer">
                        <span className="truncate max-w-[100px]">styles.css</span>
                        <X className="w-3 h-3 text-zinc-600 hover:text-white cursor-pointer" />
                    </div> */}
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-2">
                    <button
                        onClick={onRun}
                        className="flex items-center gap-1.5 bg-[#00FF41]/10 hover:bg-[#00FF41]/20 text-[#00FF41] border border-[#00FF41]/30 px-2.5 py-1 rounded text-xs transition-colors"
                        title="Run Code (Ctrl + Enter)"
                    >
                        <Play className="w-3 h-3 fill-current" />
                        <span className="font-medium">Run</span>
                    </button>
                    <button className="text-zinc-400 hover:text-white p-1 rounded">
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Code Editor Area */}
            <div className="flex-1 w-full h-full relative overflow-hidden">
                {/* Line Numbers */}
                {/* <div className="flex flex-col text-zinc-600 select-none text-right pr-2 border-r border-zinc-800 font-mono shrink-0">
                    <span>1</span>
                    <span>2</span>
                    <span>3</span>
                    <span>4</span>
                </div> */}
                {/* Code Content */}
                {/* <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                    <div className="truncate"><span className="text-purple-400">import</span> React <span className="text-purple-400">from</span> <span className="text-emerald-300">'react'</span>;</div>
                    <div className="truncate"><span className="text-blue-400">export default function</span> <span className="text-yellow-300">App</span>() &#123;</div>
                    <div className="pl-4 text-zinc-500 truncate">// Code editor active line</div>
                    <div className="truncate">&#125;</div>
                </div> */}

                <Editor
                    height="100%"
                    width="100%"
                    defaultLanguage="javascript"
                    theme="hc-black"
                    // --- MAGIC MULTI-TAB PROPS ---
                    path={activeFile.name} //path -> creates invisible ITextModel for each each file!
                    language={activeFile.language} //for syntax highlight switch (JS vs CSS)
                    value={activeFile.value} //actual code
                    onChange={(newValue) => onFileChange?.(activeFile.name, newValue ?? '')} //new save value function
                    // -----------------------------
                    // value={code || defaultCode}
                    // onChange={(value) => setCode && setCode(value)}
                    onMount={handleEditorMount}
                    options={{
                        fontsize: 14,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        tabSize: 2,
                        wordWrap: 'o',
                        fontFamily: 'monospace',
                        renderLineHighlight: 'line', // Draws a subtle full-line highlight box instead of a high-contrast border
                        renderLineHighlightOnlyWhenFocus: false,
                        overviewRulerBorder: false,  // Removes right scrollbar border glow
                        hideCursorInOverviewRuler: true,
                        padding: { top: 12 }
                    }}
                >

                </Editor>
            </div>

        </div>
    );
}