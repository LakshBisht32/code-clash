import pool from "../db.js";
import { getProblemById } from "../data/problems.js";
import { runOnJudge0, runHiddenTests } from "../utils/judge0Client.js";
import { recordVerifiedSubmission } from "../state/verifiedSubmissions.js";

export const run = async (req, res) => {
  try {
    const { language, code, input } = req.body;

    if (!language || !code) {
      return res.status(400).json({ message: "language and code are required" });
    }

    const result = await runOnJudge0(language, code, input || "");

    res.status(200).json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Code execution service is unavailable" });
  }
};

export const submit = async (req, res) => {
  try {
    const { roomCode, language, code } = req.body;

    if (!roomCode || !language || !code) {
      return res
        .status(400)
        .json({ message: "roomCode, language and code are required" });
    }

    const room = await pool.query(
      "SELECT problem_id FROM rooms WHERE room_code=$1",
      [roomCode]
    );

    if (room.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    const problem = getProblemById(room.rows[0].problem_id);

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    const result = await runHiddenTests(language, code, problem.hiddenTests);

    recordVerifiedSubmission(roomCode, req.username, result);

    res.status(200).json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Code execution service is unavailable" });
  }
};
