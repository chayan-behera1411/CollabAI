import { io } from "socket.io-client";

//Backend URL where Socket.io is listening
const BACKEND_URL = "http://localhost:5000";

//Create a single, shared socket instance across the client
export const socket = io(BACKEND_URL, {
    autoConnect: false, //Prevents connecting until the user enters the workspace
    withCredentials: true //Forwards cookies during the initial handshake
});