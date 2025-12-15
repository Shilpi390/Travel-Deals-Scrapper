import React from "react";
import { Link } from "react-router-dom";
import "./Legal.css";

const Privacy = () => {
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
          <h1>Privacy Policy</h1>
          <p className="last-updated">Last Updated: March 22, 2025</p>
        </section>

        <section className="legal-section">
          <h2>Our Commitment</h2>
          <p>
            At TravelSniffer, your privacy is our priority. This policy outlines how we collect, use, and protect your data.
          </p>
        </section>

        <section className="legal-section">
          <h2>Information We Collect</h2>
          <ul>
            <li><strong>Account Data:</strong> Name, email, preferences.</li>
            <li><strong>Usage Data:</strong> Searches, alerts, activity.</li>
            <li><strong>Payment Data:</strong> Bookings are handled securely.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>How We Use It</h2>
          <p>
            To personalize deals, send alerts, and improve our service via anonymized analytics.
          </p>
        </section>

        <section className="legal-section">
          <h2>Data Sharing</h2>
          <p>
            We don’t sell your data. It’s shared only with service providers or for legal reasons.
          </p>
        </section>

        <section className="legal-section">
          <h2>Your Rights</h2>
          <p>
            Access, update, or delete your data anytime. Contact <a href="mailto:privacy@travelsniffer.com">privacy@travelsniffer.com</a>.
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

export default Privacy;