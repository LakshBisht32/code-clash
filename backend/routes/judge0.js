import express from "express";
import { run, submit } from "../controllers/judge0Controller.js";

const router = express.Router();

router.post("/run", run);
router.post("/submit", submit);

export default router;
