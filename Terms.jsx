import React from "react";
import { Link } from "react-router-dom";
import "./Legal.css";

const Terms = () => {
  return (
    <div className="legal-page">
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/User" className="nav-link">Sign In</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/Profile" className="nav-link">Profile</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
          <Link to="/About" className="nav-link">About</Link>
        </nav>
      </header>

      <main className="legal-content">
        <section className="legal-header">
          <h1>Terms of Use</h1>
          <p className="last-updated">Effective Date: March 22, 2025</p>
        </section>

        <section className="legal-section">
          <h2>Acceptance</h2>
          <p>
            Using TravelSniffer means you accept these terms.
          </p>
        </section>

        <section className="legal-section">
          <h2>Our Service</h2>
          <p>
            We aggregate flight deals; you can securely book directly with us.
          </p>
        </section>

        <section className="legal-section">
          <h2>Your Responsibilities</h2>
          <ul>
            <li>Use for personal purposes only.</li>
            <li>Keep your account secure.</li>
            <li>No misuse (e.g., scraping).</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>Bookings</h2>
          <p>
            Payments and bookings are handled by protectively.
          </p>
        </section>

        <section className="legal-section">
          <h2>Liability</h2>
          <p>
            We’re not liable for third-party errors or booking issues.
          </p>
        </section>

        <section className="legal-section">
          <h2>Changes</h2>
          <p>
            Terms may update; check here for the latest.
          </p>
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
            Cheap flight searching from anywhere, to everywhere<br />
            © 2025 TravelSniffer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Terms;