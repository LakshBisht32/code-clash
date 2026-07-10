import express from "express";
import {
  createRoom,
  joinRoom,
  getRoom
} from "../controllers/roomController.js";

const router = express.Router();

router.get("/:roomCode", getRoom);

router.post("/create", createRoom);

router.post("/join", joinRoom);

export default router;