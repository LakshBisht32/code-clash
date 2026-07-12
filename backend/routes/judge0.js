import express from "express";
import { run, submit } from "../controllers/judge0Controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/run", requireAuth, run);
router.post("/submit", requireAuth, submit);

export default router;
