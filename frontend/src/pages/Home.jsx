import "../styles/home.css";
import "../styles/modal.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaBolt,
  FaUsers,
  FaTrophy,
  FaGamepad,
  FaCode,
  FaFlagCheckered,
} from "react-icons/fa6";
import { FaMedal } from "react-icons/fa";
import CreateRoom from "../components/CreateRoom";
import JoinRoom from "../components/JoinRoom";
import { API_URL } from "../config.js";

function Home() {

  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showJoinRoom, setShowJoinRoom] = useState(false);
  const [leaderboard, setLeaderboard] = useState(null);

  const navigate = useNavigate();

  const username = localStorage.getItem("username") || "Player";

  useEffect(() => {
    axios
      .get(`${API_URL}/leaderboard`)
      .then((res) => setLeaderboard(res.data))
      .catch(() => setLeaderboard({ players: [], totalPlayers: 0, totalBattles: 0 }));
  }, []);

  function handleLogout() {
    localStorage.removeItem("username");
    navigate("/");
  }

  const topPlayers = leaderboard?.players?.slice(0, 5) || [];

  return (
    <div className="home-page">

      <nav className="navbar">
        <div className="home-logo">
          <FaBolt className="home-bolt" />
          <h2>
            Code<span>Clash</span>
          </h2>
        </div>

        <div className="nav-links">
          <span onClick={() => navigate("/leaderboard")}>Leaderboard</span>
          <span onClick={() => navigate(`/profile/${username}`)}>Profile</span>
        </div>

        <div className="nav-right">
          <span className="username">{username}</span>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="home-content">

        <div className="home-hero">
          <h1>Welcome back, {username} 👋</h1>

          <p>
            Ready for your next coding battle?
          </p>

          <div className="hero-stats">
            <div className="hero-stat">
              <FaUsers />
              <span>{leaderboard ? leaderboard.totalPlayers : "—"} players</span>
            </div>
            <div className="hero-stat">
              <FaGamepad />
              <span>{leaderboard ? leaderboard.totalBattles : "—"} battles fought</span>
            </div>
          </div>
        </div>

        <div className="action-buttons">

          <button
            className="create-room"
            onClick={() => setShowCreateRoom(true)}
          >
            <span className="button-title">🚀 Create Room</span>

            <span className="button-subtitle">
              Start a new coding battle
            </span>
          </button>

          <button
            className="join-room"
            onClick={() => setShowJoinRoom(true)}
          >
            <span className="button-title">🎯 Join Room</span>

            <span className="button-subtitle">
              Enter with a room code
            </span>
          </button>

        </div>

        <section className="home-section-block">
          <div className="section-heading">
            <h3><FaTrophy className="section-icon" /> Top Players</h3>
            <span className="section-link" onClick={() => navigate("/leaderboard")}>
              View full leaderboard →
            </span>
          </div>

          {topPlayers.length === 0 ? (
            <div className="section empty-section">
              <p>No battles yet — be the first to climb the board!</p>
            </div>
          ) : (
            <div className="top-players-grid">
              {topPlayers.map((p, i) => (
                <div
                  key={p.username}
                  className="section top-player-card"
                  onClick={() => navigate(`/profile/${p.username}`)}
                >
                  <FaMedal className={`medal medal-${i + 1}`} />
                  <h3>{p.username}</h3>
                  <p>{p.wins} wins · {p.win_rate}% win rate</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="home-section-block">
          <div className="section-heading">
            <h3>How It Works</h3>
          </div>

          <div className="how-it-works-grid">
            <div className="section how-card">
              <FaUsers className="stat-icon" />
              <h3>1. Create or Join</h3>
              <p>Spin up a room with your preferred difficulty, language and duration — or join a friend's with a room code.</p>
            </div>

            <div className="section how-card">
              <FaCode className="stat-icon" />
              <h3>2. Solve</h3>
              <p>Race your opponent to solve the same problem. Your code stays private — only submission status is visible.</p>
            </div>

            <div className="section how-card">
              <FaFlagCheckered className="stat-icon" />
              <h3>3. Win</h3>
              <p>Pass all hidden tests before your opponent to win. Fastest correct submission takes the battle.</p>
            </div>
          </div>
        </section>

      </main>

      <footer className="home-footer">
        <p>CodeClash — sharpen your skills, one battle at a time.</p>
      </footer>

      {showCreateRoom && (
        <CreateRoom
          closeModal={() => setShowCreateRoom(false)}
        />
      )}

      {showJoinRoom && (
        <JoinRoom
          closeModal={() => setShowJoinRoom(false)}
        />
      )}

    </div>
  );
}

export default Home;
