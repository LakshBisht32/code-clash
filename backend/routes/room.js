import express from "express";
import {
  createRoom,
  joinRoom,
  getRoom
} from "../controllers/roomController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/:roomCode", requireAuth, getRoom);

router.post("/create", requireAuth, createRoom);

router.post("/join", requireAuth, joinRoom);

export default router;
