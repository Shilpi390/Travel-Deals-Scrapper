import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaPlane, FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import "./Alert.css";

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newAlert, setNewAlert] = useState({
    departure: "",
    destination: "",
    date: "",
  });
  const [sortBy, setSortBy] = useState("date");
  const [editingAlert, setEditingAlert] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  console.log("Token:", token); // Debug token

  // Memoize fetchAlerts with useCallback
  const fetchAlerts = useCallback(async () => {
    if (!token) {
      navigate("/User");
      setLoading(false); // Clear loading if no token
      return;
    }
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:5000/api/alerts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched alerts from backend:", response.data); // Debug response
      setAlerts(Array.isArray(response.data) ? response.data : []);
      setError("");
    } catch (error) {
      console.error("Error fetching alerts:", error.response?.data || error.message);
      setError("Failed to load alerts: " + (error.response?.data?.error || error.message));
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/User");
      }
    } finally {
      setLoading(false); // Ensure loading is cleared
    }
  }, [token, navigate]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAlert((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddAlert = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate("/User");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:5000/api/alerts",
        { departure: newAlert.departure, destination: newAlert.destination, date: newAlert.date },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Added alert:", response.data);
      setAlerts((prev) => [...prev, response.data]);
      setNewAlert({ departure: "", destination: "", date: "" });
      setError("");
    } catch (error) {
      console.error("Error adding alert:", error.response?.data);
      setError("Failed to add alert: " + (error.response?.data.error || "Unknown error"));
    }
  };

  const handleEditAlert = (alert) => {
    setEditingAlert(alert);
    setNewAlert({ departure: alert.departure, destination: alert.destination, date: alert.date });
  };

  const handleUpdateAlert = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate("/User");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:5000/api/alerts",
        { departure: newAlert.departure, destination: newAlert.destination, date: newAlert.date },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Updated alert by adding new:", response.data);
      await axios.delete(`http://localhost:5000/api/alerts/${editingAlert.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Deleted old alert ID:", editingAlert.id);
      setAlerts((prev) => [...prev.filter((a) => a.id !== editingAlert.id), response.data]);
      setEditingAlert(null);
      setNewAlert({ departure: "", destination: "", date: "" });
      setError("");
      fetchAlerts();
    } catch (error) {
      console.error("Error updating alert:", error.response?.data);
      setError("Failed to update alert: " + (error.response?.data.error || "Unknown error"));
    }
  };

  const handleDeleteAlert = async (alertId) => {
    if (window.confirm("Are you sure you want to delete this alert?")) {
      if (!token) {
        navigate("/User");
        return;
      }
      try {
        console.log("Deleting alert ID:", alertId);
        await axios.delete(`http://localhost:5000/api/alerts/${alertId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Alert deleted successfully");
        setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
        setError("");
      } catch (error) {
        console.error("Error deleting alert:", error.response?.data);
        setError("Failed to delete alert: " + (error.response?.data.error || "Unknown error"));
      }
    }
  };

  const handleSort = (criteria) => {
    setSortBy(criteria);
    const sortedAlerts = [...alerts].sort((a, b) => {
      if (criteria === "date") return new Date(a.date) - new Date(b.date);
      if (criteria === "departure") return a.departure.localeCompare(b.departure);
      if (criteria === "destination") return a.destination.localeCompare(b.destination);
      return 0;
    });
    setAlerts(sortedAlerts);
  };

  return (
    <div className="alerts-page">
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/User" className="nav-link">Sign In</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/Profile" className="nav-link">Profile</Link>
          <Link to="/About" className="nav-link">About Us</Link>
        </nav>
      </header>

      <main className="alerts-content">
        <div className="alerts-header">
          <h1>Price Alerts</h1>
          <p className="subtitle">Get notified when flight prices drop for your favorite routes</p>
        </div>

        <section className="alert-form-section">
          <div className="alert-form-container">
            <h2>{editingAlert ? "Edit Your Alert" : "Set a New Alert"}</h2>
            <form onSubmit={editingAlert ? handleUpdateAlert : handleAddAlert} className="alert-form">
              <div className="form-group">
                <label htmlFor="departure">From</label>
                <input
                  type="text"
                  id="departure"
                  name="departure"
                  value={newAlert.departure}
                  onChange={handleInputChange}
                  placeholder="e.g., BLR"
                  required
                  aria-label="Departure airport code"
                />
              </div>
              <div className="form-group">
                <label htmlFor="destination">To</label>
                <input
                  type="text"
                  id="destination"
                  name="destination"
                  value={newAlert.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., DEL"
                  required
                  aria-label="Destination airport code"
                />
              </div>
              <div className="form-group">
                <label htmlFor="date">Travel Date</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={newAlert.date}
                  onChange={handleInputChange}
                  required
                  aria-label="Travel date"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="add-btn">
                  <FaPlus /> {editingAlert ? "Update Alert" : "Create Alert"}
                </button>
                {editingAlert && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setEditingAlert(null)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        {alerts.length > 0 && !loading && (
          <div className="sort-controls">
            <span>Sort by:</span>
            <button
              onClick={() => handleSort("date")}
              className={sortBy === "date" ? "sort-btn active" : "sort-btn"}
            >
              Date
            </button>
            <button
              onClick={() => handleSort("departure")}
              className={sortBy === "departure" ? "sort-btn active" : "sort-btn"}
            >
              Departure
            </button>
            <button
              onClick={() => handleSort("destination")}
              className={sortBy === "destination" ? "sort-btn active" : "sort-btn"}
            >
              Destination
            </button>
          </div>
        )}

        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading your alerts...</p>
          </div>
        )}

        {error && <p className="error-message">{error}</p>}

        {!loading && alerts.length === 0 && (
          <div className="no-alerts">
            <FaPlane className="no-alerts-icon" />
            <h3>No Alerts Yet</h3>
            <p>Set up an alert above to track flight prices!</p>
          </div>
        )}

        {!loading && alerts.length > 0 && (
          <div className="alerts-grid">
            {alerts.map((alert) => (
              <div key={alert.id} className="alert-card" role="article">
                <div className="alert-header">
                  <FaPlane className="alert-icon" />
                  <h3>
                    {alert.departure} <span className="arrow">➔</span> {alert.destination}
                  </h3>
                </div>
                <div className="alert-details">
                  <p>
                    <strong>Date:</strong> {new Date(alert.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="alert-actions">
                  <button
                    onClick={() => handleEditAlert(alert)}
                    className="edit-btn"
                    aria-label={`Edit alert for ${alert.departure} to ${alert.destination}`}
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAlert(alert.id)}
                    className="delete-btn"
                    aria-label={`Delete alert for ${alert.departure} to ${alert.destination}`}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
            <p>Cheap flight searching from anywhere, to everywhere</p>
            © 2025 TravelSniffer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Alerts;