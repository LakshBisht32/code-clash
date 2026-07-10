import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import authRoutes from "./routes/auth.js";
import roomRoutes from "./routes/room.js";
import judge0Routes from "./routes/judge0.js";
import statsRoutes from "./routes/stats.js";
import { createServer } from "http";
import { Server } from "socket.io";
import initializeSocket from "./socket/socket.js";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const PORT = process.env.PORT || 5000;

const app = express();

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/room", roomRoutes);
app.use("/judge0", judge0Routes);
app.use(statsRoutes);

app.get("/", (req, res) => {
  res.send("CodeClash Backend Running");
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
});

// Central error handler (also catches malformed JSON bodies)
app.use((err, req, res, next) => {
  console.log(err);
  res.status(err.status || 500).json({ message: "Server Error" });
});

pool.connect()
  .then(() => {
    console.log("Connected to PostgreSQL");
  })
  .catch((err) => {
    console.log("Database connection failed");
    console.log(err);
  });

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
  },
});

initializeSocket(io);

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});