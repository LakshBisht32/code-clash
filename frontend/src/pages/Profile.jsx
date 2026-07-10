import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FaBolt, FaArrowLeft, FaUserCircle } from "react-icons/fa";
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

    axios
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
              <FaUserCircle className="profile-avatar" />
              <h1>{user.username}</h1>
            </div>

            <div className="profile-stats">
              <div className="stat-card">
                <h2>{user.wins}</h2>
                <p>Wins</p>
              </div>
              <div className="stat-card">
                <h2>{user.losses}</h2>
                <p>Losses</p>
              </div>
              <div className="stat-card">
                <h2>{user.battles}</h2>
                <p>Battles</p>
              </div>
              <div className="stat-card">
                <h2>{winRate}%</h2>
                <p>Win Rate</p>
              </div>
            </div>

            <h3 className="recent-title">Recent Battles</h3>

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

                  return (
                    <div key={b.id} className={`history-row outcome-${outcome.toLowerCase()}`}>
                      <span className="history-outcome">{outcome}</span>
                      <span>vs {opponent || "—"}</span>
                      <span>{b.duration} min</span>
                      <span>{new Date(b.created_at).toLocaleDateString()}</span>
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
