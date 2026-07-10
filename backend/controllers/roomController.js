import pool from "../db.js";
import {
  getRandomProblemByDifficulty,
  getProblemById,
  sanitizeProblem,
} from "../data/problems.js";

function generateRoomCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";

  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

export const createRoom = async (req, res) => {
  try {
    const {
      roomName,
      difficulty,
      language,
      duration,
      username,
    } = req.body;

    if (!roomName || !roomName.trim()) {
      return res.status(400).json({
        message: "Room name is required",
      });
    }

    if (roomName.trim().length > 100) {
      return res.status(400).json({
        message: "Room name must be 100 characters or fewer",
      });
    }

    if (username && username.trim().length > 100) {
      return res.status(400).json({
        message: "Username must be 100 characters or fewer",
      });
    }

    const roomCode = generateRoomCode();

    const problem = getRandomProblemByDifficulty(difficulty);
    const problemId = problem.id;

    console.log("Generated problemId:", problemId);

    const room = await pool.query(
      `INSERT INTO rooms
      (
        room_code,
        room_name,
        difficulty,
        language,
        duration,
        problem_id
      )
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING id`,

      [
        roomCode,
        roomName,
        difficulty,
        language,
        duration,
        problemId,
      ]
    );

    if (username) {
      await pool.query(
        `INSERT INTO room_players(room_id, username) VALUES($1,$2)`,
        [room.rows[0].id, username]
      );
    }

    console.log("Room inserted successfully");

    res.status(201).json({
      message: "Room Created Successfully",
      roomCode,
      problemId,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

export const joinRoom = async (req, res) => {
  try {

    const { roomCode, username } = req.body;

    if (!username || !username.trim()) {
      return res.status(400).json({
        message: "Username is required",
      });
    }

    if (username.trim().length > 100) {
      return res.status(400).json({
        message: "Username must be 100 characters or fewer",
      });
    }

    const room = await pool.query(
      "SELECT * FROM rooms WHERE room_code=$1",
      [roomCode]
    );

    if (room.rows.length === 0) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    const roomId = room.rows[0].id;

    const players = await pool.query(
      "SELECT * FROM room_players WHERE room_id=$1",
      [roomId]
    );

    const alreadyJoined = players.rows.some((p) => p.username === username);

    if (!alreadyJoined && players.rows.length >= 2) {
      return res.status(400).json({
        message: "Room is Full",
      });
    }

    if (!alreadyJoined) {
      await pool.query(
        `INSERT INTO room_players(room_id, username)
         VALUES($1,$2)`,
        [roomId, username]
      );
    }

    res.status(200).json({
      message: "Room Joined Successfully",
      room: room.rows[0],
      problemId: room.rows[0].problem_id,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error",
    });

  }
};

export const getRoom = async (req, res) => {
  try {

    const { roomCode } = req.params;

    const room = await pool.query(
      "SELECT * FROM rooms WHERE room_code=$1",
      [roomCode]
    );

    if (room.rows.length === 0) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    const problem = sanitizeProblem(getProblemById(room.rows[0].problem_id));

    res.status(200).json({
      ...room.rows[0],
      problem,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      message: "Server Error",
    });

  }
};