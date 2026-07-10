import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaBolt, FaTrophy, FaArrowLeft } from "react-icons/fa";
import { API_URL } from "../config.js";
import "../styles/leaderboard.css";

function Leaderboard() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUsername = localStorage.getItem("username");

  useEffect(() => {
    axios
      .get(`${API_URL}/leaderboard`)
      .then((res) => setPlayers(res.data.players))
      .catch(() => setError("Couldn't load the leaderboard right now."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="leaderboard-page">
      <nav className="lb-navbar">
        <div className="lb-logo" onClick={() => navigate("/home")}>
          <FaBolt className="lb-bolt" />
          <h2>Code<span>Clash</span></h2>
        </div>

        <span className="lb-back" onClick={() => navigate("/home")}>
          <FaArrowLeft /> Home
        </span>
      </nav>

      <main className="lb-content">
        <h1><FaTrophy className="lb-trophy" /> Leaderboard</h1>
        <p className="lb-subtitle">Top coders ranked by battle wins.</p>

        {loading && <p className="lb-status">Loading standings...</p>}
        {error && <p className="lb-status">{error}</p>}

        {!loading && !error && players.length === 0 && (
          <p className="lb-status">No battles yet — be the first to climb the board!</p>
        )}

        {!loading && players.length > 0 && (
          <div className="lb-table">
            <div className="lb-row lb-header">
              <span>Rank</span>
              <span>Player</span>
              <span>Wins</span>
              <span>Losses</span>
              <span>Battles</span>
              <span>Win Rate</span>
            </div>

            {players.map((p, i) => (
              <div
                key={p.username}
                className={`lb-row ${p.username === currentUsername ? "lb-me" : ""}`}
                onClick={() => navigate(`/profile/${p.username}`)}
              >
                <span className={`lb-rank ${i < 3 ? `lb-rank-${i + 1}` : ""}`}>
                  #{i + 1}
                </span>
                <span className="lb-player">{p.username}</span>
                <span>{p.wins}</span>
                <span>{p.losses}</span>
                <span>{p.battles}</span>
                <span>{p.win_rate}%</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Leaderboard;
