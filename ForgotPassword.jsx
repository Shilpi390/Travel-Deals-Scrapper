import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios"; // Ensure this is installed and imported
import "./ForgotPassword.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isResetMode, setIsResetMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post("http://localhost:5000/api/forgot-password", { email });
      setSuccess(response.data.message);
      setIsResetMode(true);
      console.log("Reset token (check server logs):", response.data);
    } catch (err) {
      setError(err.response?.data.error || "Failed to send reset request");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post("http://localhost:5000/api/reset-password", {
        token: resetToken,
        newPassword,
      });
      setSuccess(response.data.message);
      setTimeout(() => navigate("/User"), 2000);
    } catch (err) {
      setError(err.response?.data.error || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="background-overlay"></div>

      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/About" className="nav-link">About</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
        </nav>
      </header>

      <main className="forgot-password-content">
        <section className="forgot-password-form">
          {!isResetMode ? (
            <>
              <h1>Forgot Password</h1>
              <p className="subtitle">Enter your email to receive a reset link.</p>
              {error && <p className="error-message">{error}</p>}
              {success && <p className="success-message">{success}</p>}
              <form onSubmit={handleRequestReset}>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={loading}
                  />
                </div>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <span className="loader"></span> : "Send Reset Link"}
                </button>
                <p className="back-link">
                  <Link to="/User">Back to Sign In</Link>
                </p>
              </form>
            </>
          ) : (
            <>
              <h1>Reset Password</h1>
              <p className="subtitle">Enter the token from your email and your new password.</p>
              {error && <p className="error-message">{error}</p>}
              {success && <p className="success-message">{success}</p>}
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label htmlFor="reset-token">Reset Token</label>
                  <input
                    type="text"
                    id="reset-token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Enter the token"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="new-password">New Password</label>
                  <input
                    type="password"
                    id="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    disabled={loading}
                  />
                </div>
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <span className="loader"></span> : "Reset Password"}
                </button>
                <p className="back-link">
                  <Link to="/User">Back to Sign In</Link>
                </p>
              </form>
            </>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-links">
            <Link to="/privacy" className="footer-link">Privacy</Link>
            <Link to="/security" className="footer-link">Security</Link>
            <Link to="/terms" className="footer-link">Terms of Use</Link>
            <Link to="/contact" className="footer-link">Contact Us</Link>
          </div>
          <p className="footer-copyright">
          Cheap flight searching from anywhere, to everywhere
          © 2025 TravelSniffer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default ForgotPassword;