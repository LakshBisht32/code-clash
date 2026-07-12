import { useState } from "react";
import http from "../api/http.js";
import { useNavigate } from "react-router-dom";
import { FaBullseye, FaXmark } from "react-icons/fa6";
import { API_URL } from "../config.js";

function JoinRoom({ closeModal }) {
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleJoin() {
    if (!roomCode.trim()) {
      setError("Room code is required.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await http.post(`${API_URL}/room/join`, {
        roomCode: roomCode.trim(),
      });

      navigate(`/waiting-room/${roomCode.trim()}`, {
        state: {
          roomCode: roomCode.trim(),
          problemId: response.data.problemId,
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

        <button className="modal-close" onClick={closeModal} disabled={loading} aria-label="Close">
          <FaXmark />
        </button>

        <div className="modal-header">
          <span className="modal-icon-badge modal-icon-badge-join"><FaBullseye /></span>
          <div className="modal-title-group">
            <h2>Join Room</h2>
            <p className="modal-subtitle">Enter with a room code</p>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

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
