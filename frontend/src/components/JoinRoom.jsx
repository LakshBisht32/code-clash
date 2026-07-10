import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config.js";

function JoinRoom({ closeModal }) {
  const [roomCode, setRoomCode] = useState("");
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleJoin() {
    if (!username.trim() || !roomCode.trim()) {
      setError("Username and room code are required.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/room/join`, {
        roomCode: roomCode.trim(),
        username: username.trim(),
      });

      navigate(`/waiting-room/${roomCode.trim()}`, {
        state: {
          roomCode: roomCode.trim(),
          problemId: response.data.problemId,
          username: username.trim(),
          host: false,
        },
      });

    } catch (err) {
      setError(err.response?.data?.message || "Server Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">

        <h2>Join Room</h2>

        {error && <p className="form-error">{error}</p>}

        <label>Username</label>

        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label>Room Code</label>

        <input
          type="text"
          placeholder="Enter Room Code"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
        />

        <div className="modal-buttons">

          <button
            className="cancel-btn"
            onClick={closeModal}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            className="create-btn"
            onClick={handleJoin}
            disabled={loading}
          >
            {loading ? "Joining..." : "Join Room"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default JoinRoom;