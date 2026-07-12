import "../styles/home.css";
import "../styles/modal.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../api/http.js";
import {
  FaBolt,
  FaUsers,
  FaGamepad,
  FaCode,
  FaFlagCheckered,
  FaRocket,
  FaBullseye,
  FaArrowRightFromBracket,
  FaArrowRight,
  FaTrophy,
  FaUser,
} from "react-icons/fa6";
import CreateRoom from "../components/CreateRoom";
import JoinRoom from "../components/JoinRoom";
import { API_URL } from "../config.js";
import { disconnectSocket } from "../socket/socket.js";

function Home() {

  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showJoinRoom, setShowJoinRoom] = useState(false);
  const [leaderboard, setLeaderboard] = useState(null);

  const navigate = useNavigate();

  const username = localStorage.getItem("username") || "Player";

  useEffect(() => {
    http
      .get(`${API_URL}/leaderboard`)
      .then((res) => setLeaderboard(res.data))
      .catch(() => setLeaderboard({ players: [], totalPlayers: 0, totalBattles: 0 }));
  }, []);

  function handleLogout() {
    disconnectSocket();
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/");
  }

  const steps = [
    {
      icon: <FaUsers className="stat-icon" />,
      title: "Create or Join",
      text: "Spin up a room with your preferred difficulty, language and duration — or join a friend's with a room code.",
    },
    {
      icon: <FaCode className="stat-icon" />,
      title: "Solve",
      text: "Race your opponent to solve the same problem. Your code stays private — only submission status is visible.",
    },
    {
      icon: <FaFlagCheckered className="stat-icon" />,
      title: "Win",
      text: "Pass all hidden tests before your opponent to win. Fastest correct submission takes the battle.",
    },
  ];

  return (
    <div className="home-page">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-noise" aria-hidden="true" />

      <nav className="navbar">
        <div className="home-logo">
          <FaBolt className="home-bolt" />
          <h2>
            Code<span>Clash</span>
          </h2>
        </div>

        <div className="nav-links">
          <span className="nav-link" onClick={() => navigate("/leaderboard")}>
            <FaTrophy /> Leaderboard
          </span>
          <span className="nav-link" onClick={() => navigate(`/profile/${username}`)}>
            <FaUser /> Profile
          </span>
        </div>

        <div className="nav-right">
          <div className="nav-user">
            <span className="user-avatar"><FaUser /></span>
            <span className="username">{username}</span>
          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            <FaArrowRightFromBracket />
            Logout
          </button>
        </div>
      </nav>

      <main className="home-content">

        <div className="home-hero-grid">

          <div className="home-hero">
            <span className="hero-badge">
              <span className="hero-badge-dot" />
              <FaBolt /> Real-time 1v1 coding battles
            </span>

            <h1>
              Let's clash, <span className="accent-text">{username}</span>
              <span className="hero-emoji"> ⚡</span>
            </h1>

            <p>
              Your next opponent is already warming up. Are you?
            </p>

            <div className="hero-stats">
              <div className="hero-stat-card">
                <span className="hero-stat-icon"><FaUsers /></span>
                <div>
                  <div className="hero-stat-value">{leaderboard ? leaderboard.totalPlayers : "—"}</div>
                  <div className="hero-stat-label">Players</div>
                </div>
              </div>

              <div className="hero-stat-card">
                <span className="hero-stat-icon"><FaGamepad /></span>
                <div>
                  <div className="hero-stat-value">{leaderboard ? leaderboard.totalBattles : "—"}</div>
                  <div className="hero-stat-label">Battles Fought</div>
                </div>
              </div>
            </div>

            <div className="action-buttons">

              <button
                className="create-room"
                onClick={() => setShowCreateRoom(true)}
              >
                <span className="action-icon-badge"><FaRocket /></span>

                <span className="action-text">
                  <span className="button-title">Create Room</span>
                  <span className="button-subtitle">Start a new coding battle</span>
                </span>

                <FaArrowRight className="action-arrow" />
              </button>

              <button
                className="join-room"
                onClick={() => setShowJoinRoom(true)}
              >
                <span className="action-icon-badge"><FaBullseye /></span>

                <span className="action-text">
                  <span className="button-title">Join Room</span>
                  <span className="button-subtitle">Enter with a room code</span>
                </span>

                <FaArrowRight className="action-arrow" />
              </button>

            </div>
          </div>

          <div className="home-hero-visual" aria-hidden="true">
            <div className="hero-glow" />
            <img src="/hero.png" alt="" className="hero-image" />

            <div className="floating-chip chip-vs">
              <FaBolt /> Live 1v1
            </div>

            <div className="floating-chip chip-win">
              <FaTrophy /> Fastest correct wins
            </div>
          </div>

        </div>

        <section className="home-section-block">
          <div className="section-heading">
            <h3><FaCode className="section-icon" /> How It Works</h3>
          </div>

          <div className="how-it-works-grid">
            {steps.map((step, i) => (
              <div key={step.title} className="section how-card">
                <span className="how-card-number">{i + 1}</span>
                {step.icon}
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

      </main>

      <footer className="home-footer">
        <p><FaBolt className="footer-bolt" /> CodeClash — sharpen your skills, one battle at a time.</p>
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
