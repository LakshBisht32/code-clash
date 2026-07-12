import express from "express";
import { getLeaderboard, getProfile } from "../controllers/statsController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/leaderboard", requireAuth, getLeaderboard);
router.get("/profile/:username", requireAuth, getProfile);

export default router;
