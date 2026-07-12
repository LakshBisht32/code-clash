import { io } from "socket.io-client";
import { API_URL } from "../config.js";

const socket = io(API_URL, {
  autoConnect: false,
  auth: (cb) => cb({ token: localStorage.getItem("token") }),
});

export function connectSocket() {
  if (!localStorage.getItem("token")) return;
  if (socket.connected) return;

  socket.connect();
}

export function disconnectSocket() {
  socket.disconnect();
}

export default socket;
