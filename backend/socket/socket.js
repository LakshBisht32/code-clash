import pool from "../db.js";
import { verifyToken } from "../utils/jwt.js";
import { getVerifiedSubmission } from "../state/verifiedSubmissions.js";

const DISCONNECT_GRACE_MS = 20000;

export default function initializeSocket(io) {
  const roomPlayers = {};
  const roomMeta = {};
  const roomSubmissions = {};
  const disconnectGraceTimers = {};

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const payload = verifyToken(token);
      socket.data.username = payload.username;
      next();
    } catch {
      next(new Error("Invalid or expired session"));
    }
  });

  function currentSocketFor(roomCode, username) {
    return roomPlayers[roomCode]?.find((p) => p.username === username);
  }

  async function resolveBattle(roomCode) {
    const meta = roomMeta[roomCode];

    if (!meta || meta.resolved) return;

    meta.resolved = true;
    clearTimeout(meta.timeoutHandle);

    const submissions = roomSubmissions[roomCode] || {};
    const players = meta.players || [];

    const passers = players.filter((u) => submissions[u]?.allPassed);

    let winner = null;

    if (passers.length === 1) {
      winner = passers[0];
    } else if (passers.length > 1) {
      winner = passers.sort(
        (a, b) => submissions[a].submittedAt - submissions[b].submittedAt
      )[0];
    }

    const loserUsername = winner ? players.find((u) => u !== winner) || null : null;

    const elapsedSeconds = (username) =>
      submissions[username]
        ? Math.max(0, Math.round((submissions[username].submittedAt - meta.startedAt) / 1000))
        : null;

    const winnerTime = winner ? elapsedSeconds(winner) : null;
    const loserTime = loserUsername ? elapsedSeconds(loserUsername) : null;

    const [player1, player2] = [players[0] || null, players[1] || null];

    try {
      await pool.query(
        `INSERT INTO battles
          (room_id, problem_id, player1, player2, winner, duration, player1_result, player2_result)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          meta.dbRoomId,
          meta.problemId,
          player1,
          player2,
          winner,
          meta.duration,
          submissions[player1] ? JSON.stringify(submissions[player1]) : null,
          submissions[player2] ? JSON.stringify(submissions[player2]) : null,
        ]
      );

      await pool.query(
        "UPDATE rooms SET status='finished', winner=$1 WHERE room_code=$2",
        [winner, roomCode]
      );

      for (const username of players) {
        await pool.query(
          "UPDATE users SET battles = battles + 1 WHERE username=$1",
          [username]
        );
      }

      if (winner) {
        await pool.query(
          "UPDATE users SET wins = wins + 1 WHERE username=$1",
          [winner]
        );

        const loser = players.find((u) => u !== winner);

        if (loser) {
          await pool.query(
            "UPDATE users SET losses = losses + 1 WHERE username=$1",
            [loser]
          );
        }
      }
    } catch (err) {
      console.log("Failed to persist battle result:", err);
    }

    for (const username of players) {
      const player = currentSocketFor(roomCode, username);

      if (!player) continue;

      const opponentUsername = players.find((u) => u !== username);
      const you = submissions[username];
      const opponent = submissions[opponentUsername];

      const result = username === winner ? "Win" : winner === null ? "Draw" : "Lose";

      io.to(player.socketId).emit("battle-result", {
        result,
        winner,
        loser: loserUsername,
        yourScore: you ? `${you.passed}/${you.total}` : "0/0",
        opponentScore: opponent ? `${opponent.passed}/${opponent.total}` : "0/0",
        winnerTime,
        loserTime,
      });
    }

    delete roomSubmissions[roomCode];
    delete roomMeta[roomCode];
  }

  io.on("connection", (socket) => {
    console.log("User Connected:", socket.id);

    // Join Room
    socket.on("join-room", ({ roomCode }) => {
      const username = socket.data.username;

      socket.join(roomCode);

      if (!roomPlayers[roomCode]) {
        roomPlayers[roomCode] = [];
      }

      const existing = roomPlayers[roomCode].find(
        (player) => player.username === username
      );

      if (existing) {
        existing.socketId = socket.id;
      } else if (roomPlayers[roomCode].length < 2) {
        roomPlayers[roomCode].push({
          socketId: socket.id,
          username,
        });
      }

      const graceKey = `${roomCode}:${username}`;

      if (disconnectGraceTimers[graceKey]) {
        clearTimeout(disconnectGraceTimers[graceKey]);
        delete disconnectGraceTimers[graceKey];

        socket.to(roomCode).emit("opponent-status", {
          username,
          status: "Coding...",
        });
      }

      io.to(roomCode).emit("room-data", {
        players: roomPlayers[roomCode].map((p) => p.username),
      });

      // Resync a client that (re)joined mid-battle, e.g. after a refresh.
      const meta = roomMeta[roomCode];

      if (meta && !meta.resolved) {
        io.to(socket.id).emit("battle-start", {
          startedAt: meta.startedAt,
          duration: meta.duration,
        });
      }

      console.log(`${username} joined ${roomCode}`);
    });

    // Start Battle
    socket.on("start-battle", async (roomCode) => {
      try {
        const result = await pool.query(
          "SELECT id, duration, problem_id FROM rooms WHERE room_code=$1",
          [roomCode]
        );

        if (result.rows.length === 0) return;

        const room = result.rows[0];
        const startedAt = Date.now();

        await pool.query(
          "UPDATE rooms SET started_at = NOW(), status='battling' WHERE room_code=$1",
          [roomCode]
        );

        if (roomMeta[roomCode]?.timeoutHandle) {
          clearTimeout(roomMeta[roomCode].timeoutHandle);
        }

        roomMeta[roomCode] = {
          dbRoomId: room.id,
          problemId: room.problem_id,
          duration: room.duration,
          startedAt,
          resolved: false,
          players: (roomPlayers[roomCode] || []).map((p) => p.username),
        };

        roomSubmissions[roomCode] = {};

        roomMeta[roomCode].timeoutHandle = setTimeout(() => {
          resolveBattle(roomCode);
        }, room.duration * 60 * 1000);

        io.to(roomCode).emit("battle-start", { startedAt, duration: room.duration });
      } catch (err) {
        console.log(err);
      }
    });

    // Leave Room (waiting room only, before a battle starts)
    socket.on("leave-room", async ({ roomCode }) => {
      const username = socket.data.username;

      socket.leave(roomCode);

      if (roomPlayers[roomCode]) {
        roomPlayers[roomCode] = roomPlayers[roomCode].filter(
          (p) => p.username !== username
        );

        io.to(roomCode).emit("room-data", {
          players: roomPlayers[roomCode].map((p) => p.username),
        });

        if (roomPlayers[roomCode].length === 0) {
          delete roomPlayers[roomCode];
        }
      }

      try {
        await pool.query(
          `DELETE FROM room_players
           WHERE username=$1 AND room_id=(SELECT id FROM rooms WHERE room_code=$2)`,
          [username, roomCode]
        );
      } catch (err) {
        console.log("Failed to remove room_players row on leave:", err);
      }
    });

    socket.on("player-status", ({ roomCode, status }) => {
      socket.to(roomCode).emit("opponent-status", {
        username: socket.data.username,
        status,
      });
    });

    // Submit Code
    socket.on("submit-code", ({ roomCode }) => {
      const username = socket.data.username;

      if (!roomMeta[roomCode] || roomMeta[roomCode].resolved) return;

      // Trust only the server-verified result from the /judge0/submit
      // HTTP call (see state/verifiedSubmissions.js) - never the client's
      // own claim - so a submission can't be faked via this socket event.
      const verified = getVerifiedSubmission(roomCode, username);

      if (!verified) return;

      const { passed, total } = verified;

      if (!roomSubmissions[roomCode]) {
        roomSubmissions[roomCode] = {};
      }

      roomSubmissions[roomCode][username] = {
        passed,
        total,
        allPassed: passed === total,
        submittedAt: Date.now(),
      };

      const players = roomMeta[roomCode].players || [];
      const submittedCount = players.filter(
        (u) => roomSubmissions[roomCode][u]
      ).length;

      // A submission that passes every hidden test wins immediately -
      // no need to wait for the opponent.
      if (passed === total || submittedCount >= players.length) {
        resolveBattle(roomCode);
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log("Disconnected:", socket.id);

      for (const room in roomPlayers) {
        const player = roomPlayers[room].find(
          (p) => p.socketId === socket.id
        );

        if (!player) continue;

        const { username } = player;

        roomPlayers[room] = roomPlayers[room].filter(
          (p) => p.socketId !== socket.id
        );

        io.to(room).emit("room-data", {
          players: roomPlayers[room].map((p) => p.username),
        });

        const meta = roomMeta[room];

        if (meta && !meta.resolved) {
          io.to(room).emit("opponent-status", {
            username,
            status: "Disconnected",
          });

          const graceKey = `${room}:${username}`;

          if (disconnectGraceTimers[graceKey]) {
            clearTimeout(disconnectGraceTimers[graceKey]);
          }

          disconnectGraceTimers[graceKey] = setTimeout(() => {
            delete disconnectGraceTimers[graceKey];
            resolveBattle(room);
          }, DISCONNECT_GRACE_MS);
        } else {
          pool
            .query(
              `DELETE FROM room_players
               WHERE username=$1 AND room_id=(SELECT id FROM rooms WHERE room_code=$2)`,
              [username, room]
            )
            .catch((err) =>
              console.log("Failed to remove room_players row on disconnect:", err)
            );

          if (roomPlayers[room].length === 0) {
            delete roomPlayers[room];
          }
        }
      }
    });
  });
}
