import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import http from "../api/http.js";
import {
  FaUsers,
  FaCopy,
  FaCheck,
  FaBolt,
  FaArrowRightFromBracket,
  FaUser,
} from "react-icons/fa6";
import socket from "../socket/socket.js";
import { API_URL } from "../config.js";
import "../styles/waiting.css";

function WaitingRoom() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();

  const roomCode = location.state?.roomCode || params.roomCode;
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
    http
      .get(`${API_URL}/room/${roomCode}`)
      .then((res) => setRoom(res.data))
      .catch(() => {});
  }, [roomCode]);

  useEffect(() => {
    socket.emit("join-room", { roomCode });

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
  }, [roomCode, navigate]);

  function handleStartBattle() {
    socket.emit("start-battle", roomCode);
  }

  function handleLeaveRoom() {
    socket.emit("leave-room", { roomCode });
    navigate("/home");
  }

  return (
    <div className="waiting-page">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-noise" aria-hidden="true" />

      <div className="waiting-card">

        <div className="waiting-header">
          <span className="waiting-icon-badge"><FaUsers /></span>
          <div className="waiting-title-group">
            <h1>Waiting Room</h1>
            <p className="waiting-subtitle">Share the code below to invite your opponent</p>
          </div>
        </div>

        <span className="waiting-label">Room Code</span>

        <button className="room-code" onClick={copyRoomCode}>
          <span className="room-code-value">{roomCode}</span>
          <span className="copy-hint">
            {copied ? (<><FaCheck /> Copied!</>) : (<><FaCopy /> Click to copy</>)}
          </span>
        </button>

        {room && (
          <div className="room-settings">
            <div className="room-setting-chip">
              <span className="chip-label">Difficulty</span>
              <span className="chip-value">{room.difficulty}</span>
            </div>
            <div className="room-setting-chip">
              <span className="chip-label">Language</span>
              <span className="chip-value">{room.language}</span>
            </div>
            <div className="room-setting-chip">
              <span className="chip-label">Duration</span>
              <span className="chip-value">{room.duration} min</span>
            </div>
          </div>
        )}

        <h3><FaUsers className="players-heading-icon" /> Players <span className="players-count">({players.length}/2)</span></h3>

        <div className="player-list">
          {[0, 1].map((slot) => {
            const player = players[slot];
            return (
              <div key={slot} className={`player-slot ${player ? "filled" : "empty"}`}>
                <span className={`player-avatar ${player ? "" : "player-avatar-empty"}`}>
                  <FaUser />
                </span>
                <span className={`player-name ${player ? "" : "player-name-empty"}`}>
                  {player || "Waiting for player..."}
                </span>
              </div>
            );
          })}
        </div>

        {host ? (
          <button
            className="start-battle-btn"
            onClick={handleStartBattle}
            disabled={players.length < 2}
          >
            {players.length < 2 ? "Waiting for opponent..." : (<><FaBolt /> Start Battle</>)}
          </button>
        ) : (
          <p className="waiting-text">Waiting for host to start the battle...</p>
        )}

        <span className="leave-link" onClick={handleLeaveRoom}>
          <FaArrowRightFromBracket /> Leave room
        </span>

      </div>
    </div>
  );
}

export default WaitingRoom;
