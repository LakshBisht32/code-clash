import pool from "../db.js";

export const getLeaderboard = async (req, res) => {
  try {
    const players = await pool.query(
      `SELECT
        username,
        wins,
        losses,
        battles,
        CASE WHEN battles = 0 THEN 0
             ELSE ROUND((wins::numeric / battles) * 100, 1)
        END AS win_rate
      FROM users
      ORDER BY wins DESC, win_rate DESC
      LIMIT 20`
    );

    const totals = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM users) AS total_players,
        (SELECT COUNT(*) FROM battles) AS total_battles`
    );

    res.status(200).json({
      players: players.rows,
      totalPlayers: Number(totals.rows[0].total_players),
      totalBattles: Number(totals.rows[0].total_battles),
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await pool.query(
      `SELECT username, wins, losses, battles, rating, created_at
       FROM users WHERE username=$1`,
      [username]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const recentBattles = await pool.query(
      `SELECT id, room_id, problem_id, player1, player2, winner, duration, created_at
       FROM battles
       WHERE player1=$1 OR player2=$1
       ORDER BY created_at DESC
       LIMIT 10`,
      [username]
    );

    res.status(200).json({
      user: user.rows[0],
      recentBattles: recentBattles.rows,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
