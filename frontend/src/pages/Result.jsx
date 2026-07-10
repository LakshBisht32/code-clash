import { useLocation, useNavigate } from "react-router-dom";
import "../styles/result.css";

function Result() {
  const navigate = useNavigate();
  const location = useLocation();

  const result = location.state?.result || "Lose";
  const winner = location.state?.winner;
  const yourScore = location.state?.yourScore;
  const opponentScore = location.state?.opponentScore;

  const heading =
    result === "Win" ? "🏆 Victory!" : result === "Draw" ? "🤝 Draw" : "😔 Defeat";

  const subheading =
    result === "Win"
      ? "Congratulations!"
      : result === "Draw"
      ? "Nobody cracked it in time."
      : "Better Luck Next Time";

  return (
    <div className="result-page">
      <div className="result-card">

        <h1>{heading}</h1>

        <h2>{subheading}</h2>

        {result === "Lose" && winner && (
          <p>
            Winner: <strong>{winner}</strong>
          </p>
        )}

        {result === "Win" && (
          <p>You won the battle! 🎉</p>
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
            Back to Home
          </button>

          <button className="secondary" onClick={() => navigate("/leaderboard")}>
            View Leaderboard
          </button>
        </div>

      </div>
    </div>
  );
}

export default Result;
