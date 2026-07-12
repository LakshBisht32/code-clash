import { Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import Battle from "./pages/Battle";
import Result from "./pages/Result";
import WaitingRoom from "./pages/WaitingRoom";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Auth />}
      />

      <Route
        path="/home"
        element={<ProtectedRoute><Home /></ProtectedRoute>}
      />

      <Route
        path="/waiting-room/:roomCode"
        element={<ProtectedRoute><WaitingRoom /></ProtectedRoute>}
      />

      <Route
        path="/battle/:roomCode"
        element={<ProtectedRoute><Battle /></ProtectedRoute>}
      />

      <Route
        path="/result"
        element={<ProtectedRoute><Result /></ProtectedRoute>}
      />

      <Route
        path="/leaderboard"
        element={<ProtectedRoute><Leaderboard /></ProtectedRoute>}
      />

      <Route
        path="/profile/:username"
        element={<ProtectedRoute><Profile /></ProtectedRoute>}
      />

      <Route
        path="/profile"
        element={<ProtectedRoute><Profile /></ProtectedRoute>}
      />

      <Route
        path="*"
        element={<Navigate to="/" />}
      />

    </Routes>
  );
}

export default App;
