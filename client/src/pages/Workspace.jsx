import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/layout/Navbar';
import PresenceAvatars from '../components/workspace/PresenceAvatars';
import Sidebar from '../components/layout/Sidebar';
import CodeEditor from '../components/workspace/CodeEditor';
import Terminal from '../components/workspace/Terminal';
import AIAssistant from '../components/workspace/AIAssistant';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { socket } from '../socket'; //singleton socket instance
import { useParams } from 'react-router-dom'; //hook
import { useAuth } from '../context/AuthContext';
import { detectLanguage } from '../utils/languageDetector';

//Guardrails for local File & Folder Import (Plan 3, Segment 3 - handling File Imports)
const ALLOWED_EXTENSIONS = new Set([
  'js', 'jsx', 'ts', 'tsx', 'py', 'cpp', 'c', 'h', 'hpp',
  'java', 'html', 'css', 'scss', 'json', 'md', 'txt',
  'sql', 'xml', 'yaml', 'yml', 'sh', 'bat', 'csv'
]);
const IGNORED_SEGMENTS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '__pycache__']);
const MAX_IMPORT_SIZE_BYTES = 500 * 1024; //500 KB per file (limit)

export default function Workspace() {

  //extracts roomId from URL (React Router parses this automatically)
  const { roomId } = useParams();
  const { user, loading } = useAuth();

  // Single Source of Truth: Multi-File Dictionary (Lifted Up State from CodeEditor.jsx)
  //MULTI-TAB STATE INTIALIZATION
  //
  // 1. File Dictionary ->
  // start with default files. Use dictionary for faster lookup and switch
  // parent "code" prop for starting val for App.jsx so we dont lose anything
  const [files, setFiles] = useState({
    'App.jsx': {
      name: 'App.jsx',
      language: 'javascript',
      value: `// Welcome to CollabAI Workspace\nfunction greetUser() {\n  console.log("System initialized. Welcome aboard!");\n}\n\ngreetUser();`,
    },
    'styles.css': {
      name: 'styles.css',
      language: 'css',
      value: `/* Workspace Styles */\nbody {\n  background: black;\n}`,
    },
  });

  // Tracks which file is currently open in Monaco
  const [activeFileName, setActiveFileName] = useState('App.jsx');
  // Always holds the freshest files dictionary for Socket Listeners (no stale closures)
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files; //ref mirrored with latest files state
  }, [files]);


  // CODE STATE NOT USED ANYMORE !!! --------- X
  //   const [code, setCode] = useState(`// Welcome to CollabAI Workspace
  // function greetUser() {
  //   console.log("System initialized. Welcome aboard!");
  // }

  // greetUser();`); ----------- X

  //Ephemeral Ledger of who is in the room
  const [activeUsers, setActiveusers] = useState([]);

  // State to hold execution logs
  const [logs, setLogs] = useState([]);
  // State to hold execution times to display time took to execute code (in ms)
  const [executionTime, setExecutionTime] = useState(null);

  // ------------------------------------------>
  // Socket.io Connection Lifecycle
  // ------------------------------------------>
  useEffect(() => {
    //-------PREREQUISITES before connecting socket--------
    //Wait until AuthContext finishes verifying the user session
    if (loading || !user) return;

    const displayName = user.username || user.email?.split('@')[0] || 'Developer';
    const avatarUrl = user.avatarUrl || `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(user.email || displayName)}`;

    // ----------------End of Prerequisites--------------------------
    //1. Init persistent Websocket tunnel
    socket.connect();
    //2. Log successful handshake : as soon as the TCP connection opens
    socket.on("connect", () => {
      // console.log("⚡ Connected to WebSocket server with ID:", socket.id);
      // console.log(`⚡ Connected! Asking server to join room: ${roomId}`)

      //pass the roomId grabbed from the URL + temporary guest name
      socket.emit("join-room", {
        roomId: roomId,
        // -----NO LONGER GUEST RANDOM GENERATE USED------- username: `Guest_${Math.floor(Math.random() * 1000)}` // Generates "Guest_randomNumber"\
        username: displayName,
        avatarUrl: avatarUrl
      });
    });

    //ADDING LISTENERS ------------>

    //Arrival Listener
    socket.on("user-joined", ({ socketId, username, avatarUrl: joinedAvatar }) => {
      // console.log(`👋 ${username} joined!`);
      //add the new user to out array without wiping out existing one
      // Guard Clause: if this socketId is already in our array, ignore it!
      setActiveusers((prev) => {
        // Guard Clause: if this socketId is already in our array, ignore it!
        if (prev.some((user) => user.socketId === socketId)) return prev;
        //Otherwise, add them safely
        return [...prev, { socketId, username, avatarUrl: joinedAvatar }];
      });
      // send latest workspace files SNAPSHOT privately to new joinee
      socket.emit("sync-workspace-state", {
        targetSocketId: socketId, //private receiver ID
        files: filesRef.current, //latest multi-file dictionary
      });
    });

    //Roster Catcher
    socket.on("initial-roster", (roster) => {
      // console.log("📋 Received initial roster:", roster);
      setActiveusers(roster);
    });

    //Departure listener
    socket.on("user-left", ({ socketId }) => {
      // console.log(`🏃 User ${socketId} left!`);
      //filter out the user who just disconnected
      setActiveusers((prev) => prev.filter((user) => user.socketId !== socketId));
    });

    //receive real-time code updates from other users
    socket.on("code-update", ({ fileName, newCode }) => {
      // setCode((prevCode) => (
      //   // Guard Clause: Only update state if the incoming code is actually different!
      //   // This breaks any potential infinite ping-pong loop.
      //   (prevCode !== newCode ? newCode : prevCode)
      // ));
      const targetFile = fileName || activeFileName;
      setFiles((prev) => {
        if (!prev[targetFile] || prev[targetFile].value === newCode) return prev;
        return {
          ...prev,
          [targetFile]: {
            ...prev[targetFile],
            value: newCode,
          },
        };
      });
    });

    //File Creation Receiver
    socket.on("file-create", ({ fileName, fileData }) => {
      setFiles((prev) => {
        //Guard Clause: skip if file already exists (locally)
        if (prev[fileName]) return prev;
        return { ...prev, [fileName]: fileData }; //add peer's file without changing our active tab
      });
    });

    //File Deletion Receiver
    socket.on("file-delete", ({ fileName }) => {
      setFiles((prev) => {
        const keys = Object.keys(prev);
        //Guard Clause: skip if file missing or last file
        if (!prev[fileName] || keys.length <= 1) return prev;
        //save existing files, delete the target file from dictionary & return the updated copt object
        const copy = { ...prev };
        delete copy[fileName];
        return copy;
      });
      //--- if viewing a deleted file
      // and we deleted it --> safely switch to first remaining file
      //  --> use filesRef.current to pick from latest remaining keys
      setActiveFileName((currentActive) => {
        if(currentActive !== fileName) return currentActive; //keep current tab if unaffected
        const remaining = Object.keys(filesRef.current).filter((k) => k !== fileName);
        return remaining[0] || currentActive; //fallback to first remaining file
      });
    });

    //Late-Joiner Workspace SNAPSHOT Provider
    socket.on("sync-workspace-state", ({ files: syncedFiles }) => {
      // Guard Clause: against empty payload
      if(!syncedFiles || Object.keys(syncedFiles).length === 0) return;
      //Replace starter files with room's currently live files
      setFiles(syncedFiles); 
      //Keep active tab if exists in SNAPSHOT || switch to first file
      setActiveFileName((currentActive) =>
        syncedFiles[currentActive] ? currentActive : Object.keys(syncedFiles)[0]
      ); 
    });
    // ------------------------------>

    //3. Log disconnection
    socket.on("disconnect", (reason) => {
      console.log("🔌 Disconnected from WebSocket server:", reason);
    });
    //4. Teardown / Cleanup on unmount (prevents zombie connections)\
    return () => {
      socket.off("connect");
      socket.off("code-update"); //clean up LISTENER
      socket.off("file-create");
      socket.off("file-delete");
      socket.off("sync-workspace-state");
      socket.off("user-joined");
      socket.off("initial-roster");
      socket.off("user-left");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [roomId, user, loading]); //added roomId to the dependency array (so it reconnects if URL changes)

  // Dispatches local edits to the WebSocket network
  //UPDATE -> replacing handleCodeChange with 3 helper functions ---->
  //File (tab) Changer
  const handleFileChange = (fileName, newCode) => {
    // setCode(newCode);
    // socket.emit("code-change", { roomId, newCode });
    setFiles((prev) => ({
      ...prev,
      [fileName]: { ...prev[fileName], value: newCode },
    }));
    socket.emit('code-change', { roomId, fileName, newCode });
  };

  //File Creator
  const handleCreateFile = (rawName => {
    const cleanName = rawName.trim();
    if (!cleanName || files[cleanName]) return false;

    //file object --> for local state & socket payload to match
    const newFile = {
      name: cleanName,
      language: detectLanguage(cleanName),
      value: `// ${cleanName}\n`,
    };
    setFiles((prev) => ({
      ...prev,
      [cleanName]: newFile, // add new file to local dictionary
    }));
    setActiveFileName(cleanName);
    //broadcast creation to peers and yourself
    socket.emit('file-create', { roomId, fileName: cleanName, fileData: newFile });
    return true;
  });

  //File Deleter
  const handleDeleteFile = (fileName) => {
    const keys = Object.keys(files);
    if (keys.length <= 1) return;
    setFiles((prev) => {
      const copy = { ...prev };
      delete copy[fileName];
      return copy;
    });
    if (activeFileName === fileName) {
      setActiveFileName(keys.find((k) => k !== fileName));
    }
    //broadcast deletion to peers and yourself
    socket.emit('file-delete', { roomId, fileName });
  };

  //File & Folder Importer (Browser-First Reading + Socket Relay)
  const handleImportFiles = async (fileList) => {
    const incomingFiles = Array.from(fileList);
    if(incomingFiles.length === 0) return;

    const importedEntries = {};
    let skippedCount = 0;

    for(const file of incomingFiles){
      //1. Determine clean display path (strip top-level folder prefix)\
      const rawPath = file.webkitRelativePath || file.name;
      const pathParts = rawPath.split('/').filter(Boolean);

      //Guard Clause: skip ignored folders (big size unnecessary)
      if(pathParts.some((part) => IGNORED_SEGMENTS.has(part) || part.startsWith('.'))){
        skippedCount++;
        continue;
      }
      const cleanName = pathParts.length > 1 ? pathParts.slice(1).join('/') : pathParts[0];
      const ext = cleanName.split('.').pop()?.toLowerCase() || '';

      // Guard Clause: skip binary media extensions or oversized files > 500 KB
      if(!ALLOWED_EXTENSIONS.has(ext) || file.size > MAX_IMPORT_SIZE_BYTES){
        skippedCount++;
        continue;
      }

      try{
        //2. Read file content in async browser memory
        const textContent = await file.text();
        importedEntries[cleanName] = {
          name: cleanName,
          language: detectLanguage(cleanName),
          value: textContent,
        };
      }catch(err){
        console.error(`Failed to read ${cleanName}:`, err);
        skippedCount++;
      }
    }

    const importedNames = Object.keys(importedEntries);
    if(importedNames.length === 0){
      setLogs((prev) => [
        ...prev,
        {type: 'error', text: 'ImportWarning: No supported text/code files under 500 KB were found.'}
      ]);
      return;
    }

    // 3. Merge all imported files into local workspace state in one batch
    setFiles((prev) => ({
      ...prev,
      ...importedEntries,
    }));
    setActiveFileName(importedNames[0]);

    // 4. Broadcast each imported file to everyone via existing file-create relay
    importedNames.forEach((fileName) => {
      socket.emit('file-create', {
        roomId,
        fileName,
        fileData: importedEntries[fileName],
      });
    });

    setLogs((prev) => [
      ...prev,
      {
        type: 'info',
        text: `Imported ${importedNames.length} file(s)${skippedCount > 0 ? ` (${skippedCount} skipped)` : ''}.`,
      },
    ]);
  };
  // ------------------------------------------>

  // Helper to Clear Logs
  const clearLogs = () => setLogs([]);

  // ------------------------------------------>
  // CODE EXECUTION ENGINE (IMPORTANT)
  // ------------------------------------------>
  const runCode = () => {
    setLogs([]); //tool to update logs --> clears previous terminal output
    const activeFile = files[activeFileName];
    if (!activeFile) return;

    //Language Guard: browser runtime (`new Function`) only executes javascript
    if (activeFile.language !== 'javascript') {
      setLogs([
        {
          type: 'error',
          text: `ExecutionError: Cannot execute '${activeFile.name}' (${activeFile.language}) directly in the JS runtime.`,
        },
      ]);
      setExecutionTime('0.0');
      return;
    }
    const capturedLogs = [];
    //1. save orginal log
    const originalLog = console.log; //saving native logs to restore later
    //Start Time
    const startTime = performance.now();

    //2. intercept console.log to capture O/P
    console.log = (...args) => {
      const output = args
        .map(arg => (typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)))
        .join(' ');
      capturedLogs.push({ type: 'info', text: output });
      originalLog(...args); //Keep standard console.log working as well
      // in the hidden browser console
    };

    try {
      //3. Safely run the JS code from Monaco state --> current file's code buffer
      const runFn = new Function(files[activeFileName].value);
      runFn();
    } catch (error) {
      capturedLogs.push({ type: 'error', text: `${error.name}: ${error.message}` });
    } finally {

      //End Timer
      const endTime = performance.now();
      const duration = (endTime - startTime).toFixed(1) // toFixed(1) returns time till "1" decimal place
      //4. Restore original console.log
      console.log = originalLog;
      //5. Update terminal state with captured outputs
      setLogs(capturedLogs);
      setExecutionTime(duration); //Save execution duration
    }
  }
  // ------------------------------------------>

  return (
    <div className="fixed inset-0 bg-black text-white flex flex-col overflow-hidden">
      <Navbar>
        {/* <span className="text-red-500 font-bold">TESTING 123</span> */}
        {/* <span className="text-red-500 font-bold">Users: {activeUsers.length}</span> */}
        {/* Clean, abstract, readable */}
        <PresenceAvatars activeUsers={activeUsers} />
      </Navbar>

      <div className="flex-1 flex overflow-hidden min-w-0 min-h-0">
        <Sidebar
          files={files}
          activeFileName={activeFileName}
          onSelectFile={setActiveFileName}
          onCreateFile={handleCreateFile}
          onDeleteFile={handleDeleteFile}
          onImportFiles={handleImportFiles}
        />

        <Group orientation="horizontal" className="flex-1">
          {/* Main Column (Editor + Terminal) */}
          <Panel defaultSize={65} minSize={30}>
            <Group orientation="vertical">
              <Panel defaultSize={70} minSize={20}>
                <CodeEditor
                  files={files}
                  activeFileName={activeFileName}
                  onSelectFile={setActiveFileName}
                  onFileChange={handleFileChange}
                  onDeleteFile={handleDeleteFile}
                  onRun={runCode}
                />
              </Panel>

              <Separator className="h-1 bg-zinc-800 hover:bg-[#00FF41] cursor-row-resize transition-colors" />

              <Panel defaultSize={30} minSize={20}>
                <Terminal logs={logs} clearLogs={clearLogs} executionTime={executionTime} />
              </Panel>
            </Group>
          </Panel>

          <Separator className="w-1 bg-zinc-800 hover:bg-[#00FF41] cursor-col-resize transition-colors" />

          {/* AI Column */}
          <Panel defaultSize={35} minSize={20}>
            <AIAssistant />
          </Panel>
        </Group>
      </div>
    </div>
  );
}