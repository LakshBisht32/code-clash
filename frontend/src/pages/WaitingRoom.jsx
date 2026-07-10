import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import socket from "../socket/socket.js";
import { API_URL } from "../config.js";
import "../styles/waiting.css";

function WaitingRoom() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();

  const roomCode = location.state?.roomCode || params.roomCode;
  const username = location.state?.username || localStorage.getItem("username");
  const host = location.state?.host;

  const [players, setPlayers] = useState([]);
  const [room, setRoom] = useState(null);
  const [copied, setCopied] = useState(false);

  function copyRoomCode() {
    navigator.clipboard?.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  useEffect(() => {
    axios
      .get(`${API_URL}/room/${roomCode}`)
      .then((res) => setRoom(res.data))
      .catch(() => {});
  }, [roomCode]);

  useEffect(() => {
    socket.emit("join-room", {
      roomCode,
      username,
    });

    socket.on("room-data", (data) => {
      setPlayers(data.players);
    });

    socket.on("battle-start", () => {
      navigate(`/battle/${roomCode}`, {
        state: {
          roomCode,
        },
      });
    });

    return () => {
      socket.off("room-data");
      socket.off("battle-start");
    };
  }, [roomCode, username, navigate]);

  function handleStartBattle() {
    socket.emit("start-battle", roomCode);
  }

  function handleLeaveRoom() {
    socket.emit("leave-room", { roomCode, username });
    navigate("/home");
  }

  return (
    <div className="waiting-page">
      <div className="waiting-card">

        <h1>Waiting Room</h1>

        <h2>Room Code</h2>

        <button className="room-code" onClick={copyRoomCode}>
          {roomCode}
          <span className="copy-hint">{copied ? "Copied!" : "Click to copy"}</span>
        </button>

        {room && (
          <div className="room-settings">
            <p><strong>Difficulty:</strong> {room.difficulty}</p>
            <p><strong>Language:</strong> {room.language}</p>
            <p><strong>Duration:</strong> {room.duration} Minutes</p>
          </div>
        )}

        <h3>Players ({players.length}/2)</h3>

        {players.map((player, index) => (
          <p key={index}>👤 {player}</p>
        ))}

        {host ? (
          <button
            onClick={handleStartBattle}
            disabled={players.length < 2}
          >
            {players.length < 2 ? "Waiting for opponent..." : "Start Battle"}
          </button>
        ) : (
          <p className="waiting-text">Waiting for host to start the battle...</p>
        )}

        <span className="leave-link" onClick={handleLeaveRoom}>
          Leave room
        </span>

      </div>
    </div>
  );
}

export default WaitingRoom;
