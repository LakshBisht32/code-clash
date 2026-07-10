import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config.js";

function CreateRoom({ closeModal }) {
  const [roomData, setRoomData] = useState({
    roomName: "",
    difficulty: "Easy",
    language: "javascript",
    duration: 30,
    username: localStorage.getItem("username") || "",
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
    if (!roomData.username.trim() || !roomData.roomName.trim()) {
      setError("Username and room name are required.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/room/create`, {
        ...roomData,
        username: roomData.username.trim(),
        roomName: roomData.roomName.trim(),
      });

      navigate(`/waiting-room/${response.data.roomCode}`, {
        state: {
          roomCode: response.data.roomCode,
          problemId: response.data.problemId,
          username: roomData.username.trim(),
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

        <h2>Create Room</h2>

        {error && <p className="form-error">{error}</p>}

        <label>Username</label>

        <input
          type="text"
          name="username"
          placeholder="Enter Username"
          value={roomData.username}
          onChange={handleChange}
        />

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

        <label>Duration</label>

        <select
          name="duration"
          value={roomData.duration}
          onChange={handleChange}
        >
          <option value={15}>15 Minutes</option>
          <option value={30}>30 Minutes</option>
          <option value={45}>45 Minutes</option>
          <option value={60}>60 Minutes</option>
        </select>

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