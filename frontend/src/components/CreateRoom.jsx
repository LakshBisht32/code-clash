import { useState } from "react";
import http from "../api/http.js";
import { useNavigate } from "react-router-dom";
import { FaRocket, FaXmark } from "react-icons/fa6";
import { API_URL } from "../config.js";

function CreateRoom({ closeModal }) {
  const [roomData, setRoomData] = useState({
    roomName: "",
    difficulty: "Easy",
    language: "javascript",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;

    setRoomData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleCreate() {
    if (!roomData.roomName.trim()) {
      setError("Room name is required.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await http.post(`${API_URL}/room/create`, {
        ...roomData,
        roomName: roomData.roomName.trim(),
      });

      navigate(`/waiting-room/${response.data.roomCode}`, {
        state: {
          roomCode: response.data.roomCode,
          problemId: response.data.problemId,
          host: true,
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
          <span className="modal-icon-badge"><FaRocket /></span>
          <div className="modal-title-group">
            <h2>Create Room</h2>
            <p className="modal-subtitle">Set up a new coding battle</p>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <label>Room Name</label>

        <input
          type="text"
          name="roomName"
          placeholder="Enter Room Name"
          value={roomData.roomName}
          onChange={handleChange}
          maxLength={100}
        />

        <label>Difficulty</label>

        <select
          name="difficulty"
          value={roomData.difficulty}
          onChange={handleChange}
        >
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>

        <label>Language</label>

        <select
          name="language"
          value={roomData.language}
          onChange={handleChange}
        >
          <option value="javascript">JavaScript</option>
          <option value="cpp">C++</option>
          <option value="python">Python</option>
        </select>

        <p className="duration-hint">
          Duration is set automatically by difficulty: Easy 15 min, Medium 25 min, Hard 40 min.
        </p>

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
            onClick={handleCreate}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Room"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default CreateRoom;
