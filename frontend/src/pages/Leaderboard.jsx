import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../api/http.js";
import { FaArrowLeft } from "react-icons/fa";
import { FaBolt, FaTrophy, FaUser } from "react-icons/fa6";
import { API_URL } from "../config.js";
import "../styles/leaderboard.css";

function Leaderboard() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentUsername = localStorage.getItem("username");

  useEffect(() => {
    http
      .get(`${API_URL}/leaderboard`)
      .then((res) => setPlayers(res.data.players))
      .catch(() => setError("Couldn't load the leaderboard right now."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="leaderboard-page">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-noise" aria-hidden="true" />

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
        <div className="lb-page-header">
          <span className="lb-eyebrow">Rankings</span>
          <h1><FaTrophy className="lb-header-trophy" /> Leaderboard</h1>
          <p className="lb-subtitle">Top coders ranked by battle wins.</p>
        </div>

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
                <span className="lb-rank">
                  <span className={`lb-rank-badge ${i < 3 ? `lb-rank-badge-${i + 1}` : ""}`}>
                    {i + 1}
                  </span>
                </span>
                <span className="lb-player">
                  <span className="lb-player-avatar">
                    <FaUser />
                  </span>
                  <span className="lb-player-name">{p.username}</span>
                  {p.username === currentUsername && (
                    <span className="lb-you-tag">You</span>
                  )}
                </span>
                <span>{p.wins}</span>
                <span>{p.losses}</span>
                <span>{p.battles}</span>
                <span className="lb-winrate">
                  <span className="lb-winrate-value">{p.win_rate}%</span>
                  <span className="lb-winrate-bar">
                    <span
                      className="lb-winrate-fill"
                      style={{ width: `${Math.min(100, Math.max(0, Number(p.win_rate) || 0))}%` }}
                    />
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Leaderboard;
