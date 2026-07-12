import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import http from "../api/http.js";
import { FaArrowLeft } from "react-icons/fa";
import {
  FaBolt,
  FaTrophy,
  FaXmark,
  FaGamepad,
  FaPercent,
  FaClockRotateLeft,
  FaCheck,
  FaEquals,
  FaUser,
} from "react-icons/fa6";
import { API_URL } from "../config.js";
import "../styles/profile.css";

function Profile() {
  const navigate = useNavigate();
  const params = useParams();
  const username = params.username || localStorage.getItem("username");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) {
      setError("No profile to show.");
      setLoading(false);
      return;
    }

    http
      .get(`${API_URL}/profile/${username}`)
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || "Couldn't load this profile.")
      )
      .finally(() => setLoading(false));
  }, [username]);

  const user = data?.user;
  const winRate =
    user && user.battles > 0
      ? Math.round((user.wins / user.battles) * 100)
      : 0;

  return (
    <div className="profile-page">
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

      <main className="profile-content">
        {loading && <p className="lb-status">Loading profile...</p>}
        {error && <p className="lb-status">{error}</p>}

        {user && (
          <>
            <div className="profile-header">
              <span className="profile-avatar">
                <FaUser />
              </span>
              <div>
                <h1>{user.username}</h1>
                <p className="profile-subtitle">Battle Record</p>
              </div>
            </div>

            <div className="profile-stats">
              <div className="stat-card">
                <span className="stat-icon-badge stat-icon-wins"><FaTrophy /></span>
                <h2>{user.wins}</h2>
                <p>Wins</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon-badge stat-icon-losses"><FaXmark /></span>
                <h2>{user.losses}</h2>
                <p>Losses</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon-badge stat-icon-battles"><FaGamepad /></span>
                <h2>{user.battles}</h2>
                <p>Battles</p>
              </div>
              <div className="stat-card">
                <span className="stat-icon-badge stat-icon-rate"><FaPercent /></span>
                <h2>{winRate}%</h2>
                <p>Win Rate</p>
              </div>
            </div>

            <h3 className="recent-title"><FaClockRotateLeft /> Recent Battles</h3>

            {data.recentBattles.length === 0 && (
              <p className="lb-status">No battles played yet.</p>
            )}

            {data.recentBattles.length > 0 && (
              <div className="battle-history">
                {data.recentBattles.map((b) => {
                  const opponent =
                    b.player1 === username ? b.player2 : b.player1;

                  const outcome =
                    !b.winner ? "Draw" : b.winner === username ? "Win" : "Loss";

                  const OutcomeIcon =
                    outcome === "Win" ? FaCheck : outcome === "Loss" ? FaXmark : FaEquals;

                  return (
                    <div key={b.id} className={`history-row outcome-${outcome.toLowerCase()}`}>
                      <span className="history-outcome">
                        <span className="history-outcome-badge"><OutcomeIcon /></span>
                        {outcome}
                      </span>
                      <span className="history-opponent">vs {opponent || "—"}</span>
                      <span className="history-duration">{b.duration} min</span>
                      <span className="history-date">{new Date(b.created_at).toLocaleDateString()}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Profile;
