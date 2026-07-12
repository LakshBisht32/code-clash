import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { connectSocket } from "../socket/socket.js";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) {
      connectSocket();
    }
  }, [token]);

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
