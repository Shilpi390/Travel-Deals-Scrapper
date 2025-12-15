import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Settings.css";

const Settings = () => {
  const [user, setUser] = useState({ name: "", email: "", avatar: "" });
  const [newAvatar, setNewAvatar] = useState(null); // For file upload preview
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/User");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser({
          name: response.data.name,
          email: response.data.email,
          avatar: response.data.avatar || "", // Empty string if no avatar
        });
      } catch (err) {
        setError("Failed to load profile. Please try again.");
        console.error("Fetch profile error:", err.response?.data);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewAvatar(reader.result); // Base64 string for preview
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: user.name,
        email: user.email,
        avatar: newAvatar || user.avatar, // Use new upload or keep existing
      };
      const response = await axios.put(
        "http://localhost:5000/api/users/profile",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess("Profile updated successfully!");
      console.log("Profile update response:", response.data);
      setUser((prev) => ({ ...prev, avatar: newAvatar || prev.avatar })); // Update local state
      setNewAvatar(null); // Clear preview
      setTimeout(() => navigate("/Profile"), 2000);
    } catch (err) {
      setError("Failed to update profile: " + (err.response?.data.error || "Unknown error"));
      console.error("Update profile error:", err.response?.data);
    }
  };

  const getInitial = () => {
    return user.name ? user.name.charAt(0).toUpperCase() : "U";
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="background-overlay"></div>

      {/* Navbar */}
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/About" className="nav-link">About</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
          <Link to="/Profile" className="nav-link">Back to Profile</Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="settings-content">
        <section className="settings-form">
          <h1>Edit Profile</h1>
          <div className="avatar-circle" style={{ backgroundImage: newAvatar || user.avatar ? `url(${newAvatar || user.avatar})` : "none" }}>
            {!newAvatar && !user.avatar && <span>{getInitial()}</span>}
          </div>
          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={user.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={user.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="avatar-upload">Upload Profile Picture</label>
              <input
                type="file"
                id="avatar-upload"
                name="avatar-upload"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
            <div className="button-group">
              <button type="submit" className="save-btn">Save Changes</button>
              <Link to="/Profile" className="cancel-btn">Cancel</Link>
            </div>
          </form>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-links">
            <Link to="/privacy" className="footer-link">Privacy</Link>
            <Link to="/security" className="footer-link">Security</Link>
            <Link to="/terms" className="footer-link">Terms of Use</Link>
            <Link to="/contact" className="footer-link">Contact Us</Link>
          </div>
          <p className="footer-copyright">© 2025 TravelSniffer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Settings;