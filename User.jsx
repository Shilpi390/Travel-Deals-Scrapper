import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import "./User.css";

const User = () => {
  const [isSignIn, setIsSignIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState([]);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaNumbers, setCaptchaNumbers] = useState({ num1: 0, num2: 0 });
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const passwordRules = {
    minLength: /.{6,}/,
    uppercase: /[A-Z]/,
    lowercase: /[a-z]/,
    number: /\d/,
    special: /[!@#$%^&*(),.?":{}|<>]/,
  };

  const validatePassword = (password) => {
    const errors = [];
    if (!passwordRules.minLength.test(password)) errors.push("Password must be at least 6 characters long.");
    if (!passwordRules.uppercase.test(password)) errors.push("Password must contain at least one uppercase letter.");
    if (!passwordRules.lowercase.test(password)) errors.push("Password must contain at least one lowercase letter.");
    if (!passwordRules.number.test(password)) errors.push("Password must contain at least one number.");
    if (!passwordRules.special.test(password)) errors.push("Password must contain at least one special character.");
    return errors;
  };

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptchaNumbers({ num1, num2 });
    setCaptchaAnswer("");
    setCaptchaVerified(false);
  };

  useEffect(() => {
    generateCaptcha();
  }, [isSignIn]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "password") {
      setPasswordErrors(validatePassword(value));
    }
  };

  const handleCaptchaChange = (e) => {
    const value = e.target.value;
    setCaptchaAnswer(value);
    const correctAnswer = captchaNumbers.num1 + captchaNumbers.num2;
    setCaptchaVerified(parseInt(value) === correctAnswer);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (!captchaVerified) {
      setError("Please solve the CAPTCHA correctly.");
      setLoading(false);
      return;
    }

    if (!isSignIn) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
      const pwdErrors = validatePassword(formData.password);
      if (pwdErrors.length > 0) {
        setError("Please fix the following password issues:");
        setPasswordErrors(pwdErrors);
        setLoading(false);
        return;
      }
    }

    try {
      const response = await axios.post(
        `http://localhost:5000/api/${isSignIn ? "signin" : "signup"}`,
        {
          email: formData.email,
          password: formData.password,
          ...(isSignIn ? {} : { name: formData.name }),
        },
        { headers: { "Content-Type": "application/json" } }
      );

      localStorage.setItem("token", response.data.token);
      console.log("Token saved:", response.data.token);

      setSuccessMessage(response.data.message);
      setTimeout(() => {
        navigate(response.data.redirectTo);
      }, 1500);
    } catch (error) {
      console.error("Login/Signup Error:", error.response?.data || error.message);
      setError(error.response?.data?.error || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  return (
    <div className="user-page">
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        {!token && (
          <nav className="nav-links">
            <Link to="/" className="nav-link">Home</Link>
          </nav>
        )}
      </header>
      <main className="user-content">
        <div className="form-container">
          <h1>{isSignIn ? "Sign In to TravelSniffer" : "Join TravelSniffer"}</h1>
          <p className="subtitle">
            {isSignIn ? "Welcome back! Please sign in." : "Create your account to start saving on flights."}
          </p>

          <form onSubmit={handleSubmit}>
            {!isSignIn && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name"
                  required={!isSignIn}
                  disabled={loading}
                  aria-required={!isSignIn}
                />
              </div>
            )}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
                disabled={loading}
                aria-required="true"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-container">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  aria-required="true"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {!isSignIn && passwordErrors.length > 0 && (
                <ul className="password-errors">
                  {passwordErrors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
            {!isSignIn && (
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="password-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm your password"
                    required={!isSignIn}
                    disabled={loading}
                    aria-required={!isSignIn}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            )}
            <div className="captcha-container">
              <label htmlFor="captcha">
                Solve: {captchaNumbers.num1} + {captchaNumbers.num2} =
              </label>
              <input
                type="number"
                id="captcha"
                value={captchaAnswer}
                onChange={handleCaptchaChange}
                placeholder="Enter answer"
                required
                disabled={loading}
                aria-required="true"
              />
            </div>
            <button type="submit" disabled={loading || !captchaVerified} className="submit-btn">
              {loading ? <span className="loader"></span> : isSignIn ? "Sign In" : "Sign Up"}
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}
          {successMessage && <p className="success-message">{successMessage}</p>}

          <p className="toggle-text">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}
            <span onClick={() => setIsSignIn(!isSignIn)} className="toggle-link">
              {isSignIn ? "Sign Up" : "Sign In"}
            </span>
          </p>

          {isSignIn && (
            <p className="forgot-password">
              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </p>
          )}
        </div>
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
          <br />  © 2025 TravelSniffer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default User;