import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaPlane, FaBookmark, FaTimes, FaCheckCircle } from "react-icons/fa";
import axios from "axios";
import "./Profile.css";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("deals");
  const [user, setUser] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const fetchAlerts = useCallback(async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/alerts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlerts(response.data);
    } catch (error) {
      console.error("Error fetching alerts:", error.response?.data);
    }
  }, [token]);

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!token) {
        navigate("/User");
        return;
      }

      try {
        const userResponse = await axios.get("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(userResponse.data);
        await fetchAlerts();
      } catch (error) {
        console.error("Profile fetch error:", error.response?.data);
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/User");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [token, navigate, fetchAlerts]);

  const handleDeleteAlert = async (alertId) => {
    if (window.confirm("Are you sure you want to delete this alert?")) {
      try {
        await axios.delete(`http://localhost:5000/api/alerts/${alertId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAlerts((prevAlerts) => prevAlerts.filter((alert) => alert.id !== Number(alertId)));
      } catch (error) {
        console.error("Error deleting alert:", error.response?.data);
        alert("Failed to delete alert: " + (error.response?.data.error || "Unknown error"));
      }
    }
  };

  const handleSaveDeal = async (deal) => {
    try {
      await axios.post(
        "http://localhost:5000/api/history",
        {
          from: deal.departure,
          to: deal.destination,
          price: deal.price,
          airline: deal.airline,
          viewed: new Date().toISOString(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const userResponse = await axios.get("http://localhost:5000/api/users/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(userResponse.data);
      alert("Deal saved to your history!");
    } catch (error) {
      console.error("Error saving deal:", error.response?.data);
      alert("Failed to save deal: " + (error.response?.data.error || "Unknown error"));
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        await axios.patch(
          `http://localhost:5000/api/bookings/${bookingId}`,
          { status: "cancelled" },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const userResponse = await axios.get("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(userResponse.data);
        alert("Booking cancelled successfully!");
      } catch (error) {
        console.error("Error cancelling booking:", error.response?.data);
        alert("Failed to cancel booking: " + (error.response?.data.error || "Unknown error"));
      }
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem("token");
    navigate("/User");
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "alerts") fetchAlerts();
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return <div className="error-message">Error loading profile. Please sign in again.</div>;
  }

  return (
    <div className="profile-page">
      <div className="background-overlay"></div>
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/about" className="nav-link">About Us</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
        </nav>
        <div className="user-actions">
          <button onClick={handleSignOut} className="sign-out-btn">Sign Out</button>
        </div>
      </header>

      <main className="profile-content">
        <section className="user-info">
          <img
            src={user.avatar}
            alt={`${user.name}'s Avatar`}
            className="avatar"
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/150";
            }}
          />
          <div className="user-details">
            <h1>{user.name}</h1>
            <p>{user.email}</p>
            <div className="stats">
              <span><FaPlane /> {user.stats?.alerts || 0} Alerts</span>
              <span><FaBookmark /> {user.stats?.dealsViewed || 0} Deals Viewed</span>
            </div>
          </div>
          <Link to="/settings" className="settings-link">Edit Profile</Link>
        </section>

        <div className="tabs" role="tablist">
          {["deals", "alerts", "history", "bookings"].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => handleTabChange(tab)}
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls={`${tab}-panel`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === "deals" && (
          <div id="deals-panel" className="tab-content" role="tabpanel">
            <h2>Available Deals</h2>
            {user.searchDeals?.length > 0 ? (
              <div className="deals-grid">
                {user.searchDeals.map((deal) => (
                  <div key={deal.id} className="deal-card">
                    <FaPlane className="deal-icon" />
                    <h3>{deal.departure} → {deal.destination}</h3>
                    <p>Airline: {deal.airline}</p>
                    <p>Price: ₹{deal.price.toLocaleString()}</p>
                    <p>Date: {new Date(deal.date).toLocaleDateString()}</p>
                    <button
                      onClick={() => handleSaveDeal(deal)}
                      className="save-btn"
                    >
                      Save to History
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No deals available. Try searching for flights!</p>
            )}
          </div>
        )}

        {activeTab === "alerts" && (
          <div id="alerts-panel" className="tab-content" role="tabpanel">
            <h2>Saved Alerts</h2>
            {alerts.length > 0 ? (
              <div className="alerts-grid">
                {alerts.map((alert) => (
                  <div key={alert.id} className="alert-card">
                    <FaPlane className="alert-icon" />
                    <h3>{alert.departure} → {alert.destination}</h3>
                    <p>Date: {new Date(alert.date).toLocaleDateString()}</p>
                    <button
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No saved alerts yet.</p>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div id="history-panel" className="tab-content" role="tabpanel">
            <h2>Deal History</h2>
            {user.history.length > 0 ? (
              <div className="history-grid">
                {user.history.map((item) => (
                  <div key={item.id} className="history-card">
                    <FaPlane className="history-icon" />
                    <h3>{item.departure} → {item.destination}</h3>
                    <p>Airline: {item.airline}</p>
                    <p>Price: ₹{item.price.toLocaleString()}</p>
                    <p>Date: {new Date(item.date).toLocaleDateString()}</p>
                    <p>Viewed: {new Date(item.viewed).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>No deal history yet.</p>
            )}
          </div>
        )}

        {activeTab === "bookings" && (
          <div id="bookings-panel" className="tab-content" role="tabpanel">
            <h2>Your Bookings</h2>
            {user.bookings.length > 0 ? (
              <div className="bookings-grid">
                {user.bookings.map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="status">
                      <FaPlane className="booking-icon" />
                      {booking.status === "cancelled" ? (
                        <span className="status cancelled">
                          <FaTimes /> Cancelled
                        </span>
                      ) : (
                        <span className="status active">
                          <FaCheckCircle /> Active
                        </span>
                      )}
                    </div>
                    <h3>Booking ID: {booking.id}</h3>
                    <p>Flight: {booking.flightDetails.departure} → {booking.flightDetails.destination}</p>
                    <p>Airline: {booking.flightDetails.airline}</p>
                    <p>Amount: ₹{booking.amount.toLocaleString()}</p>
                    <p>Payment Method: {booking.paymentMethod}</p>
                    <p>Booked on: {new Date(booking.timestamp).toLocaleString()}</p>
                    <div>
                      <strong>Passengers:</strong>
                      <ul className="passenger-list">
                        {booking.passenger.map((p, index) => (
                          <li key={index}>
                            {p.fullName} ({p.title}, Seat: {p.seatNumber})
                          </li>
                        ))}
                      </ul>
                    </div>
                    {booking.status !== "cancelled" && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="delete-btn"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p>No bookings yet. Book a flight to see it here!</p>
            )}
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
            Cheap flight searching from anywhere, to everywhere<br />
            © 2025 TravelSniffer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Profile;