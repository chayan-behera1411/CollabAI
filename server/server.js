import http from "http";
import { Server } from "socket.io";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import sendEmail from "./utils/sendEmail.js";
import cookieParser from "cookie-parser";
import loginRoutes from './routes/loginRoutes.js';

//load env variables stored in .env
dotenv.config();

//init express api
const app = express();

//native HTTP server instance for providing socket.io, access to HTTP server and upgrade to websockets
const server = http.createServer(app); //delegates protocol upgrade events to Socket.io

//init Socket.io and bind it to the HTTP server
//Socket.io enforces its own validation during HTTP handshake
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", //react vite frontend URL
        methods: ["GET", "POST"],
        credentials: true
    }
});

//test connection listener ---> io is the Entire Server MANAGER & socket is individual user connection
io.on("connection", (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    //Receptionist: put the user in the requested room
    socket.on("join-room", async ({ roomId, username, avatarUrl }) => {
        socket.join(roomId);
        //Store the username & avatarUrl on the socket itself so we remember it later
        socket.username = username;
        socket.avatarUrl = avatarUrl;
        //1. Ask Socket.io for a list of everyone currently sitting in this room
        const socketsInRoom = await io.in(roomId).fetchSockets();
        // 2. Format that list into oue activeUsers array structure
        const roster = socketsInRoom.map((s) => ({
            socketId: s.id,
            username: s.username,
            avatarUrl: s.avatarUrl
        }));

        // 3. Send this complete guest list ONLY to the person who just joined
        socket.emit("initial-roster", roster);

        // 4. Announce to everyone ELSE that this new person arrived (Existing Code)

        console.log(`👤 ${username} (${socket.id}) joined room: ${roomId}`);

        // (4 Continued) --> Announce arrival to everyone else in this specific room
        socket.to(roomId).emit("user-joined", {
            socketId: socket.id,
            username: username,
            avatarUrl: avatarUrl
        });
    })

    //Courier: Listen for code changes emited from any client
    socket.on("code-change", (data) => {
        //broadcast sends to EVERY connected client EXCEPT the sender
        console.log(`📡 [Server] Relaying code change from ${socket.id} to room ${data.roomId}:`, data?.newCode?.slice(0, 30));
        // socket.broadcast.emit("code-update", data);
        //MULTICAST instead of BROADCAST --> extract roomId from data envelope
        socket.to(data.roomId).emit("code-update", data);
    });

    // --- MULTI-FILE TREE & SNAPSHOT RELAYS
    //Broadcast new file creation to everyone
    socket.on("file-create", ({ roomId, fileName, fileData }) => {
        console.log(`📄 [Server] Relaying new file "${fileName}" to room ${roomId}`);
        socket.to(roomId).emit("file-create", { fileName, fileData }); //sends new file entry to everyone
    });

    //Broadcast file deletion to everyone
    socket.on("file-delete", ({ roomId, fileName }) => {
        console.log(`🗑️ [Server] Relaying delete file "${fileName}" to room ${roomId}`);
        socket.to(roomId).emit("file-delete", { fileName }); //tell everyone to remove this file
    });

    //Deliver full workspace snapshot privately to a late-joining peer
    socket.on("sync-workspace-state", ({ targetSocketId, files }) => {
        console.log(`📦 [Server] Sending workspace snapshot from ${socket.id} -> ${targetSocketId}`); //log direct sync
        io.to(targetSocketId).emit("sync-workspace-state", { files }); //private delivery via "io.to()"
    });

    //GhostBuster : catch the ghost disconnect right before the socket is destroyed
    socket.on("disconnecting", () => {
        // a socket can be in mulitple room. we loop through them
        // (Note: socket.rooms is a Set that includes their own personal socket.id, which we ignore)
        for (const room of socket.rooms) {
            if (room !== socket.id) {
                //Announce to that room that this specific socket vanished
                socket.to(room).emit("user-left", { socketId: socket.id });
            }
        }
    });

    //disconnect listener
    socket.on("disconnect", () => {
        console.log(`❌ Client disconnected: ${socket.id}`);
    });
});

//1. MIDDLEWARE --------------------
//allows Frontend at localhost 5173 to talk with backend
app.use(cors({
    origin: 'http://localhost:5173', //react URL
    credentials: true // tells backend to accept the HTTPOnly Cookies
}));
app.use(cookieParser());

//allows express to read JSON data send in the form of API requests
app.use(express.json());

//2. DATABASE CONNECTION -----------------
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('🗄️ Successfully connected to MongoDB!'))
    .catch((error) => console.log('❌ MongoDB connection error:', error));

//3. TEST ROUTE -----------------------
// test server
app.get('/', (req, res) => {
    res.json({ message: "CollabAI Express Server is live and running!" });
});
// test email route
// app.post('/api/test-email', async (req, res)=>{
//     try{
//         //grab email address you send from frontend
//         const {targetEmail} = req.body;
//         //generate a fake 6-digit OTP for the test
//         const testOtp = Math.floor(100000 + Math.random() * 9000000).toString();
//         //use util to send
//         await sendEmail({
//             email: targetEmail, //destination email
//             subject: 'CollabAI - Your Verification Code',
//             message: `Welcome to CollabAI! Your test verification code is: ${testOtp}. This code expires in 5 minutes.`
//         });

//         res.status(200).json({ success: true, message: "Test email dispatched successfully!" });
//     }catch(error){
//         console.error("Email Error", error);
//         res.status(500).json({success: false, message: "Failed to send email."});
//     }
// });
app.use('/api/login', loginRoutes);


//4. BOOT SEQUENCE -----------------------
const PORT = process.env.port || 5000;
server.listen(PORT, () => { //updated from app to server for websockets
    console.log(`\n🚀 Server is actively listening on http://localhost:${PORT}`);
    console.log(`🔌 Ready to accept connections from the React frontend...`);
});