import { useState } from "react";
import http from "../api/http.js";
import { FaUser, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config.js";
import { connectSocket } from "../socket/socket.js";

function Login({ changeForm, initialUsername = "", successMessage = "" }) {
  const [formData, setFormData] = useState({
    username: initialUsername,
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.username.trim() || !formData.password) {
      setError("Please enter your username and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await http.post(`${API_URL}/auth/login`, {
        username: formData.username.trim(),
        password: formData.password,
      });

      // Save the session token + username for display
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", res.data.username);

      connectSocket();

      navigate("/home");

    } catch (err) {
      setError(err.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-form">
      <h2>Welcome Back!</h2>

      <p>Login to test your coding skills.</p>

      {successMessage && <p className="form-success">{successMessage}</p>}
      {error && <p className="form-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Username</label>

        <div className="input-box">
          <FaUser className="input-icon" />

          <input
            type="text"
            name="username"
            placeholder="Enter your username"
            value={formData.username}
            onChange={handleChange}
          />
        </div>

        <label>Password</label>

        <div className="input-box">
          <FaLock className="input-icon" />

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="switch-text">
        Don't have an account?

        <span onClick={changeForm}>
          Sign Up
        </span>
      </p>
    </div>
  );
}

export default Login;