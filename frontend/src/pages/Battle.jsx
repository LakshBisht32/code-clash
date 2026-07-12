import Editor from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import socket from "../socket/socket";
import "../styles/battle.css";
import { runCode, submitCode } from "../api/judge0";
import http from "../api/http.js";
import { API_URL } from "../config.js";
import {
  FaBolt,
  FaClock,
  FaPlay,
  FaRocket,
  FaCode,
  FaTerminal,
  FaKeyboard,
} from "react-icons/fa6";

const LANGUAGE_LABELS = {
  javascript: "JavaScript",
  cpp: "C++",
  python: "Python",
};

function statusVariant(status) {
  if (status === "Submitted") return "submitted";
  if (status === "Disconnected") return "disconnected";
  return "coding";
}

function Battle() {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  const [language, setLanguage] = useState("javascript");
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState("");

  const [output, setOutput] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [battleInfo, setBattleInfo] = useState(null); // { startedAt, duration }
  const [timeLeft, setTimeLeft] = useState(null);
  const [timeUp, setTimeUp] = useState(false);

  const [opponentStatus, setOpponentStatus] = useState("Coding...");

  const submittedRef = useRef(false);
  const codeByLanguageRef = useRef({});

  // Join battle room / receive server-authoritative timing (also resyncs on refresh)
  useEffect(() => {
    if (!roomCode) return;

    function handleBattleStart(data) {
      setBattleInfo(data);
    }

    socket.on("battle-start", handleBattleStart);

    socket.emit("join-room", { roomCode });

    return () => {
      socket.off("battle-start", handleBattleStart);
    };
  }, [roomCode]);

  // Load problem + room settings
  useEffect(() => {
    async function loadProblem() {
      try {
        const res = await http.get(`${API_URL}/room/${roomCode}`);

        setProblem(res.data.problem);
        setLanguage(res.data.language || "javascript");
        setCode(
          res.data.problem?.starterCode?.[res.data.language] ||
            res.data.problem?.starterCode?.javascript ||
            ""
        );

        // Fallback timing in case the socket resync missed the mount window
        if (res.data.started_at) {
          setBattleInfo((prev) =>
            prev
              ? prev
              : {
                  startedAt: new Date(res.data.started_at).getTime(),
                  duration: res.data.duration,
                }
          );
        }
      } catch (err) {
        console.log(err);
      }
    }

    loadProblem();
  }, [roomCode]);

  // Countdown driven by server-provided startedAt (survives refresh)
  useEffect(() => {
    if (!battleInfo) return;

    function tick() {
      const elapsed = (Date.now() - battleInfo.startedAt) / 1000;
      const remaining = Math.max(0, Math.round(battleInfo.duration * 60 - elapsed));

      setTimeLeft(remaining);

      if (remaining <= 0) {
        setTimeUp(true);
      }
    }

    tick();

    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [battleInfo]);

  // Receive Battle Result
  useEffect(() => {
    socket.on("battle-result", (data) => {
      navigate("/result", {
        state: data,
      });
    });

    return () => {
      socket.off("battle-result");
    };
  }, [navigate]);

  useEffect(() => {
    socket.on("opponent-status", (data) => {
      setOpponentStatus(data.status);
    });

    return () => {
      socket.off("opponent-status");
    };
  }, []);

  const formatTime = () => {
    if (timeLeft === null) return "--:--";

    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;

    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const handleRun = async () => {
    setLoading(true);

    try {
      const result = await runCode(language, code, customInput);

      if (result.compile_output) {
        setOutput(result.compile_output);
      }
      else if (result.stderr) {
        setOutput(result.stderr);
      }
      else if (result.stdout) {
        const stats = [
          result.time != null ? `Time: ${result.time}s` : null,
          result.memory != null ? `Memory: ${result.memory} KB` : null,
        ].filter(Boolean).join("\n\n          ");

        setOutput(
          `Output:
          ${result.stdout}${stats ? `\n\n          ${stats}` : ""}`
        );
      }
      else {
        setOutput(result.message || "No Output");
      }
    } catch (err) {
      console.log(err);
      setOutput("Server Error");
    }

    setLoading(false);
  };

  const handleSubmit = async () => {
    if (submittedRef.current || timeUp) return;

    // Mark as checking - NOT submitted yet. The status light should stay
    // yellow ("Coding") until we actually know the code passed everything.
    submittedRef.current = true;
    setChecking(true);

    try {
      const result = await submitCode(roomCode, language, code);

      if (!result.allPassed) {
        setOutput(
          `❌ Passed ${result.passed}/${result.total} hidden test cases.\nCannot submit until all test cases pass.`
        );

        submittedRef.current = false;
        setChecking(false);
        return;
      }

      setSubmitted(true);

      socket.emit("player-status", {
        roomCode,
        status: "Submitted",
      });

      socket.emit("submit-code", { roomCode });

      setOutput("✅ All hidden test cases passed. Waiting for battle result...");
    } catch (err) {
      console.log(err);
      setOutput("Submission Failed");
      submittedRef.current = false;
    }

    setChecking(false);
  };

  if (!problem) {
    return (
      <div className="battle-loading">
        <div className="battle-loading-spinner" />
        <p>Loading problem...</p>
      </div>
    );
  }

  return (
    <div className="battle-page">
      <div className="battle-navbar">
        <div className="battle-brand">
          <FaBolt className="battle-brand-icon" />
          <h2>Code<span>Clash</span></h2>
        </div>

        <div className="battle-right">
          <div className={`timer ${timeLeft !== null && timeLeft <= 30 ? "timer-danger" : ""}`}>
            <FaClock />
            {formatTime()}
          </div>

          <select
            className="language-select"
            value={language}
            onChange={(e) => {
              const lang = e.target.value;
              codeByLanguageRef.current[language] = code;
              setLanguage(lang);
              setCode(codeByLanguageRef.current[lang] ?? problem.starterCode[lang]);
            }}
          >
            <option value="javascript">JavaScript</option>
            <option value="cpp">C++</option>
            <option value="python">Python</option>
          </select>
        </div>
      </div>

      <div className="battle-main">

        <div className="battle-status panel">
            <h3><FaBolt className="panel-icon" /> Battle Status</h3>

            <div className="status-row">
              <span className={`status-dot status-dot-${statusVariant(submitted ? "Submitted" : "Coding")}`} />
              <span className="status-label">You</span>
              <span className="status-value">{submitted ? "Submitted" : checking ? "Checking..." : "Coding"}</span>
            </div>

            <div className="status-row">
              <span className={`status-dot status-dot-${statusVariant(opponentStatus)}`} />
              <span className="status-label">Opponent</span>
              <span className="status-value">{opponentStatus === "Disconnected" ? "Disconnected" : opponentStatus.replace("...", "")}</span>
            </div>

            {timeUp && (
              <p className="time-up-banner">⏰ Time's up! Waiting for result...</p>
            )}
        </div>

        <div className="problem-panel panel">
          <div className="problem-panel-header">
            <h2>{problem.title}</h2>
            <span className={`difficulty-badge difficulty-${problem.difficulty?.toLowerCase()}`}>
              {problem.difficulty}
            </span>
          </div>

          <p className="problem-description">{problem.description}</p>

          <h3><FaTerminal className="panel-icon" /> Example</h3>

          <pre>{problem.example}</pre>
        </div>

        <div className="editor-panel">
          <div className="editor-box panel">
              <div className="editor-toolbar">
                <FaCode className="panel-icon" />
                <span>{LANGUAGE_LABELS[language]}</span>
              </div>

              <Editor
                  height="100%"
                  language={language}
                  value={code}
                  theme="vs-dark"
                  onChange={(value)=>setCode(value)}
                  options={{ readOnly: timeUp }}
              />
          </div>

          <div className="custom-input-box panel">
            <h3><FaKeyboard className="panel-icon" /> Custom Input</h3>

              <textarea
                  value={customInput}
                  onChange={(e)=>setCustomInput(e.target.value)}
                  placeholder="Enter custom input..."
                  disabled={timeUp}
              />

          </div>

          <div className="output-box panel">
              <h3><FaTerminal className="panel-icon" /> Output</h3>
              <pre>{output || "Run your code to see output here."}</pre>

          </div>

        </div>
      </div>

      <div className="battle-footer">
        <button
        className="run-btn"
        disabled={loading || timeUp}
        onClick={handleRun}
        >
          <FaPlay />
          {loading ? "Running..." : "Run"}
        </button>

        <button
          className="submit-btn"
          onClick={handleSubmit}
          disabled={submitted || checking || timeUp}
        >
          <FaRocket />
          {submitted ? "Submitted" : checking ? "Checking..." : "Submit"}
        </button>
      </div>
    </div>
  );
}

export default Battle;
