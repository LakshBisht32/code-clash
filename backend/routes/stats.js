import express from "express";
import { getLeaderboard, getProfile } from "../controllers/statsController.js";

const router = express.Router();

router.get("/leaderboard", getLeaderboard);
router.get("/profile/:username", getProfile);

export default router;
