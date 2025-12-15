import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaPlane, FaSpinner, FaSearch, FaTimes } from "react-icons/fa";
import axios from "axios";
import "./Search.css";

const Search = () => {
  const [searchData, setSearchData] = useState({
    departure: "",
    destination: "",
    date: "",
  });
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const airports = [
    { code: "BLR", name: "Kempegowda International Airport, Bengaluru" },
    { code: "DEL", name: "Indira Gandhi International Airport, Delhi" },
    { code: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport, Mumbai" },
    { code: "HYD", name: "Rajiv Gandhi International Airport, Hyderabad" },
    { code: "MAA", name: "Chennai International Airport, Chennai" },
    { code: "CCU", name: "Netaji Subhas Chandra Bose International Airport, Kolkata" },
    { code: "GOI", name: "Goa International Airport, Goa" },
    { code: "COK", name: "Cochin International Airport, Kochi" },
    { code: "GAU", name: "Lokpriya Gopinath Bordoloi International Airport, Guwahati" },
    { code: "IXB", name: "Bagdogra Airport, Siliguri" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSearchData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setDeals([]);

    try {
      const response = await axios.get("http://localhost:5000/api/deals", {
        params: {
          departure: searchData.departure.toUpperCase(),
          destination: searchData.destination.toUpperCase(),
          date: searchData.date,
        },
      });

      const fetchedDeals = response.data;
      if (fetchedDeals.length === 0) {
        setError("No flights found for this route and date.");
      } else {
        setDeals(fetchedDeals);
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.message || "Failed to fetch flights. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSearchData({ departure: "", destination: "", date: "" });
    setDeals([]);
    setError(null);
  };

  const handleBookNowClick = (deal) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/User");
    } else {
      navigate("/Payment", { state: { deal } });
    }
  };

  return (
    <div className="search-page">
      <header className="navbar">
        <div className="logo-container">
          <h1 className="logo">TravelSniffer</h1>
          <span className="tagline">Find Your Journey</span>
        </div>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/User" className="nav-link">Sign In</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          <Link to="/about" className="nav-link">About Us</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
        </nav>
      </header>

      <main className="search-content">
        <section className="search-hero">
          <h1>Search Flights with Ease</h1>
          <p>Discover the best deals for your next adventure</p>
          <form onSubmit={handleSearch} className="search-form">
            <div className="form-group">
              <div className="input-wrapper">
                <FaPlane className="input-icon" />
                <select
                  name="departure"
                  value={searchData.departure}
                  onChange={handleChange}
                  required
                  aria-label="Departure City"
                  className="form-input"
                >
                  <option value="" disabled>From</option>
                  {airports.map((airport) => (
                    <option key={airport.code} value={airport.code}>
                      {airport.code} - {airport.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-wrapper">
                <FaPlane className="input-icon" />
                <select
                  name="destination"
                  value={searchData.destination}
                  onChange={handleChange}
                  required
                  aria-label="Destination City"
                  className="form-input"
                >
                  <option value="" disabled>To</option>
                  {airports.map((airport) => (
                    <option key={airport.code} value={airport.code}>
                      {airport.code} - {airport.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-wrapper">
                <input
                  type="date"
                  name="date"
                  value={searchData.date}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  aria-label="Travel Date"
                  className="form-input date-input"
                />
              </div>
              <button type="submit" disabled={loading} className="search-btn">
                {loading ? (
                  <>
                    <FaSpinner className="spinner-icon" /> Searching...
                  </>
                ) : (
                  <>
                    <FaSearch /> Search Flights
                  </>
                )}
              </button>
              <button type="button" onClick={handleClear} className="clear-btn">
                <FaTimes /> Clear
              </button>
            </div>
          </form>
        </section>

        <section className="results">
          {loading && (
            <div className="loading-spinner">
              <FaSpinner className="spinner" />
              <p>Finding the best deals for you...</p>
            </div>
          )}
          {error && <p className="error-message">{error}</p>}
          {!loading && deals.length === 0 && !error && (
            <p className="no-results">Enter your travel details to discover flights.</p>
          )}
          {deals.length > 0 && (
            <div className="deals-grid">
              {deals.map((deal) => (
                <div key={deal.id} className="deal-card">
                  <div className="deal-header">
                    <FaPlane className="deal-icon" />
                    <h3>{deal.airline}</h3>
                  </div>
                  <div className="deal-body">
                    <p>
                      <strong>{deal.departure}</strong> → <strong>{deal.destination}</strong>
                    </p>
                    <p>
                      <strong>Date:</strong> {new Date(deal.date).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Depart:</strong> {deal.departureTime} | <strong>Arrive:</strong>{" "}
                      {deal.arrivalTime}
                    </p>
                    <p>
                      <strong>Duration:</strong> {deal.duration}
                    </p>
                    <p>
                      <strong>Layover:</strong>{" "}
                      {deal.layover === 0 ? "Non-stop" : `${deal.layover} Stop${deal.layover > 1 ? "s" : ""}`}
                    </p>
                  </div>
                  <div className="deal-footer">
                    <p className="price">
                      ₹{deal.price ? deal.price.toLocaleString() : "N/A"} {deal.currency}
                    </p>
                    <button onClick={() => handleBookNowClick(deal)} className="book-btn">
                      Book Now
                    </button>
                    <p className="deal-source">Source: {deal.source}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>TravelSniffer</h3>
            <p>Cheap flights from anywhere, to everywhere</p>
          </div>
          <div className="footer-links">
            <Link to="/privacy" className="footer-link">Privacy Policy</Link>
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

export default Search;