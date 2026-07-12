import { useState } from "react";
import { FaUser, FaLock } from "react-icons/fa";
import http from "../api/http.js";
import { API_URL } from "../config.js";

function Signup({ changeForm }) {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prevData) => {
      return {
        ...prevData,
        [name]: value,
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.username.trim() || !formData.password) {
      setError("Please choose a username and password.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await http.post(`${API_URL}/auth/signup`, {
        username: formData.username.trim(),
        password: formData.password,
      });

      changeForm(formData.username.trim());
    } catch (err) {
      setError(err.response?.data?.message || "Signup Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-form">
      <h2>Create Account</h2>

      <p>Create your CodeClash account.</p>

      {error && <p className="form-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Username</label>

        <div className="input-box">
          <FaUser className="input-icon" />
          <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Enter your username"
          />
        </div>

        <label>Password</label>

        <div className="input-box">
          <FaLock className="input-icon" />
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
          />
        </div>

        <label>Confirm Password</label>

        <div className="input-box">
          <FaLock className="input-icon" />
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>

      <p className="switch-text">
        Already have an account?
        <span onClick={changeForm}>
          Login
        </span>
      </p>
    </div>
  );
}

export default Signup;