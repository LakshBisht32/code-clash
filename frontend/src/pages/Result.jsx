import { useLocation, useNavigate } from "react-router-dom";
import { FaTrophy, FaHandshake, FaFaceFrown, FaHouse, FaRankingStar } from "react-icons/fa6";
import "../styles/result.css";

function formatDuration(seconds) {
  if (seconds == null) return null;

  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;

  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function Result() {
  const navigate = useNavigate();
  const location = useLocation();

  const result = location.state?.result || "Lose";
  const winner = location.state?.winner;
  const loser = location.state?.loser;
  const yourScore = location.state?.yourScore;
  const opponentScore = location.state?.opponentScore;
  const winnerTime = location.state?.winnerTime;
  const loserTime = location.state?.loserTime;

  const heading =
    result === "Win" ? "Victory!" : result === "Draw" ? "Draw" : "Defeat";

  const subheading =
    result === "Win"
      ? "Congratulations!"
      : result === "Draw"
      ? "Nobody cracked it in time."
      : "Better Luck Next Time";

  const ResultIcon =
    result === "Win" ? FaTrophy : result === "Draw" ? FaHandshake : FaFaceFrown;

  return (
    <div className="result-page">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-noise" aria-hidden="true" />

      <div className={`result-card result-card-${result.toLowerCase()}`}>

        <span className="result-icon-badge">
          <ResultIcon />
        </span>

        <h1>{heading}</h1>

        <h2>{subheading}</h2>

        {winner && (
          <div className="time-row">
            <div className="time-box winner-box">
              <span className="time-label"><FaTrophy /> Winner</span>
              <span className="time-name">{winner}</span>
              <span className="time-value">
                {formatDuration(winnerTime) || "--:--"}
              </span>
            </div>

            <div className="time-box loser-box">
              <span className="time-label">Loser</span>
              <span className="time-name">{loser}</span>
              <span className="time-value">
                {loserTime != null ? formatDuration(loserTime) : "Did not finish"}
              </span>
            </div>
          </div>
        )}

        {!winner && result === "Draw" && (
          <p className="draw-note">
            Time's up — nobody passed all test cases.
          </p>
        )}

        {(yourScore || opponentScore) && (
          <div className="score-row">
            <div className="score-box">
              <span className="score-label">You</span>
              <span className="score-value">{yourScore || "0/0"}</span>
            </div>

            <div className="score-box">
              <span className="score-label">Opponent</span>
              <span className="score-value">{opponentScore || "0/0"}</span>
            </div>
          </div>
        )}

        <div className="result-buttons">
          <button onClick={() => navigate("/home")}>
            <FaHouse /> Back to Home
          </button>

          <button className="secondary" onClick={() => navigate("/leaderboard")}>
            <FaRankingStar /> View Leaderboard
          </button>
        </div>

      </div>
    </div>
  );
}

export default Result;
