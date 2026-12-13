import React, {useState } from 'react';
import { Bot, Sparkles, Bug, FileCode, Send, ListTodo, CheckCircle2, Circle, CircleDashed, Plus } from 'lucide-react'; // Ensure Lucide icons are imported!

export default function AIAssistant() {
    // ---------------------------------------------------------
    // SEGMENT 1: STATE MANAGEMENT
    // ---------------------------------------------------------
    // 1. Toggle State: tracks which viewState the user is looking at
    const [activeRightTab, setActiveRightTab] = useState('chat');

    // 2. Task State: array of objects for our Task Board
    const [tasks, setTasks] = useState([
        { id: 1, title: "Initialize Express Server", status: "completed" },
        { id: 2, title: "Build JWT Auth Route", status: "in-progress" },
        { id: 3, title: "Connect Nodemailer", status: "todo" }
    ]);
    const [newTaskTitle, setNewTaskTitle] = useState("");

    //1. Add new task to the list
    const handleAddTask = () =>{
        if(newTaskTitle.trim() === "") return; //dont add empty blank task!
        const newTask = {
            id: Date.now(), //-> generates uniquw random ID based on exact millisecond
            title: newTaskTitle,
            status: "todo"
        };
        //spread the old tasks (...tasks), and add the new one at the end
        setTasks([...tasks, newTask]);
        setNewTaskTitle(""); //clear the input bar after adding
    };

    //2. Cycles the status when a task is clicked
    const handleToggleTaskStatus = (taskId) =>{
        setTasks(tasks.map(task =>{
            if(task.id === taskId){
                //Shift the gears of the status
                let newStatus = 'todo';
                if(task.status === 'todo') newStatus = 'in-progress';
                else if(task.status === 'in-progress') newStatus = 'completed';

                return {...task, status: newStatus};
            }
            return task; //leave other tasks completely alone
        }));
    };

    return (
        <div className="h-full flex flex-col bg-[#0A0A0A] overflow-hidden min-w-0">
            {/* Header Bar */}
            {/* // ---------------------------------------------------------
            // SEGMENT 2: THE TOGGLE HEADER
            // --------------------------------------------------------- */}
            <div className="h-10 border-b border-[#00FF41]/20 bg-black px-3 flex items-center justify-between shrink-0 overflow-hidden">
                {/* The Toggle Switch */}
                <div className="flex bg-[#121212] rounded p-0.5 border border-zinc-800">
                    <button
                        onClick={() => setActiveRightTab('chat')}
                        className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition-colors ${activeRightTab === 'chat'
                                ? 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30'
                                : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                            }`}
                    >
                        <Bot className='w-3.5 h-3.5' />
                        AI Assistant

                    </button>
                    <button
                        onClick={() => setActiveRightTab('tasks')}
                        className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition-colors ${activeRightTab === 'tasks'
                                ? 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30'
                                : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
                            }`}
                    >
                        <ListTodo className='w-3.5 h-3.5' />
                        Tasks
                    </button>
                </div>
                {/* <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 truncate">
                    <Bot className="w-4 h-4 text-[#00FF41] shrink-0" />
                    <span className="truncate">AI Assistant</span>
                </div> */}

                {/* Dynamic Status Badge */}
                <div className="flex items-center gap-1.5 bg-zinc-900/80 border border-zinc-800 px-2 py-0.5 rounded-full shrink-0">
                    <Sparkles className="w-3 h-3 text-[#00FF41]" />
                    <span className="text-[10px] text-zinc-400 font-medium">
                        {activeRightTab === 'chat' ? 'Ready' : 'Synced'}
                    </span>
                </div>
            </div>

            {/* // ---------------------------------------------------------
            // SEGMENT 3: CONDITIONAL RENDERING (Chat vs Tasks)
            // --------------------------------------------------------- */}
            {activeRightTab === 'chat' ? (
                // --- VIEW A: YOUR EXISTING CHAT UI ---
                <>

                    {/* Chat Area */}
                    <div className="flex-1 p-3 flex flex-col gap-3 overflow-hidden text-xs">
                        <div className="self-end max-w-[85%] bg-zinc-800 text-zinc-200 px-3 py-2 rounded-lg border border-zinc-700 truncate">
                            <p className="font-sans truncate">How did I center a div using Tailwind?</p>
                        </div>

                        {/* AI Message */}
                        <div className="self-start max-w-[90%] w-full bg-[#00FF41] text-black p-3 rounded-xl shadow-lg break-words min-w-0 overflow-hidden">
                            <div className="flex items-center justify-between mb-1.5 border-b border-black/10 pb-1">
                                <span className="font-bold text-xs flex items-center gap-1 shrink-0">
                                    <Bot className="w-3.5 h-3.5" /> CollabAI
                                </span>
                                <span className="text-[10px] text-black/60 font-medium shrink-0">10:43 AM</span>
                            </div>
                            <p className="font-sans text-xs font-medium leading-relaxed truncate">
                                Sure! I've refactored the logic to use async/await with proper error handling and loading state.
                            </p>
                            <div className="mt-2.5 bg-black text-white px-2.5 py-1.5 rounded-lg flex items-center justify-between text-[11px] font-mono gap-2">
                                <span className="flex items-center gap-1.5 text-yellow-400 font-semibold min-w-0 truncate">
                                    <span className="bg-yellow-400/20 text-yellow-300 text-[9px] px-1 rounded shrink-0">JS</span>
                                    <span className="truncate">ChatRoom.jsx</span>
                                </span>
                                <span className="text-[#00FF41] text-[10px] flex items-center gap-0.5 hover:underline cursor-pointer shrink-0">
                                    View Diff &rarr;
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="p-2 border-t border-zinc-800 bg-[#0D0D0D] flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden shrink-0 min-w-0">
                        <button className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700/60 px-2 py-1 rounded-md text-[10px] whitespace-nowrap transition-colors shrink-0">
                            <Sparkles className="w-2.5 h-2.5 text-[#00FF41]" />
                            <span>AI Optimize</span>
                        </button>
                        <button className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-red-400 border border-zinc-700/60 px-2 py-1 rounded-md text-[10px] whitespace-nowrap transition-colors shrink-0">
                            <Bug className="w-2.5 h-2.5" />
                            <span>Debug</span>
                        </button>
                        <button className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-blue-400 border border-zinc-700/60 px-2 py-1 rounded-md text-[10px] whitespace-nowrap transition-colors shrink-0">
                            <FileCode className="w-2.5 h-2.5" />
                            <span>Explain Code</span>
                        </button>
                    </div>

                    {/* Input Bar */}
                    <div className="p-3 bg-black border-t border-[#00FF41]/20 flex items-center gap-2 shrink-0 overflow-hidden">
                        <input
                            type="text"
                            placeholder="Ask anything about your code..."
                            className="flex-1 bg-zinc-900 text-zinc-200 text-xs px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-[#00FF41] placeholder-zinc-500 font-sans"
                        />
                        <button className="bg-[#00FF41] hover:bg-[#00FF41]/80 text-black p-2 rounded-lg transition-colors flex items-center justify-center shrink-0">
                            <Send className="w-3.5 h-3.5 fill-current" />
                        </button>
                    </div>
                </>
            ) : (
                //--- VIEW B: NEW TASK BOARD UI ---
                <>
                    {/* Task List Area */}
                    <div className="flex-1 p-3 flex flex-col gap-2 overflow-y-auto text-xs">
                        {tasks.map(task =>(
                            <div key={task.id} 
                                onClick={() => handleToggleTaskStatus(task.id)}
                                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                                task.status === 'completed' ? 'bg-[#00FF41]/5 border-[#00FF41]/20' :
                                task.status === 'in-progress' ? 'bg-zinc-800/50 border-yellow-400/30' :
                                'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                            }`}>
                                {/* Status Icon */}
                                {task.status === 'completed' ? <CheckCircle2 className="w-4 h-4 text-[#00FF41]" /> :
                                task.status === 'in-progress' ? <CircleDashed className="w-4 h-4 text-yellow-400 animate-[spin_4s_linear_infinite]" /> :
                                <Circle className="w-4 h-4 text-zinc-500" />}

                                {/* Task Title */}
                                <span className={`flex-1 font-medium ${task.status === 'completed' ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                                    {task.title}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Add Task Input Bar */}
                    <div className="p-3 bg-black border-t border-zinc-800 flex items-center gap-2 shrink-0 overflow-hidden">
                        <input
                            onKeyDown={(e)=> e.key === 'Enter' && handleAddTask()} //press enter adds task instead of '+'
                            type="text"
                            value={newTaskTitle}
                            onChange={(e)=> setNewTaskTitle(e.target.value)}
                            placeholder="Add a new task..."
                            className="flex-1 bg-zinc-900 text-zinc-200 text-xs px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-yellow-400 placeholder-zinc-500 font-sans"
                        />
                        <button 
                            onClick={handleAddTask}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white p-2 rounded-lg transition-colors flex items-center justify-center shrink-0 border border-zinc-700">
                            <Plus className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </>
            )}

        </div>
    );
}