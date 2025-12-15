import React from "react";
import { Link } from "react-router-dom";
import "./Legal.css";

const Contact = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Thank you for your message! We’ll get back to you soon.");
  };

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
          <h1>Contact Us</h1>
          <p className="intro-text">
            We’re here to assist you with any questions or feedback. Let’s make your travel planning exceptional!
          </p>
        </section>

        <section className="legal-section contact-info">
          <h2>Get in Touch</h2>
          <ul>
            <li><strong>Email:</strong> <a href="mailto:support@travelsniffer.com">support@travelsniffer.com</a></li>
            <li><strong>Phone:</strong> <a href="tel:+11234567890">+1 123 456 7890</a></li>
            <li><strong>Address:</strong> 123 Travel Street, Wanderlust City, Global Country</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>Send Us a Message</h2>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input type="text" id="name" name="name" required />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" rows="4" required></textarea>
            </div>
            <button type="submit" className="submit-btn">Submit</button>
          </form>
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

export default Contact;