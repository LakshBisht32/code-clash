import { Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import Battle from "./pages/Battle";
import Result from "./pages/Result";
import WaitingRoom from "./pages/WaitingRoom";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Auth />}
      />

      <Route
        path="/home"
        element={<Home />}
      />

      <Route
        path="/waiting-room/:roomCode"
        element={<WaitingRoom />}
      />

      <Route
        path="/battle/:roomCode"
        element={<Battle />}
      />

      <Route
        path="/result"
        element={<Result />}
      />

      <Route
        path="/leaderboard"
        element={<Leaderboard />}
      />

      <Route
        path="/profile/:username"
        element={<Profile />}
      />

      <Route
        path="/profile"
        element={<Profile />}
      />

      <Route
        path="*"
        element={<Navigate to="/" />}
      />

    </Routes>
  );
}

export default App;
