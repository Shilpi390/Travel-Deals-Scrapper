import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaPlaneDeparture, FaRocket, FaUsers, FaSearch } from "react-icons/fa";
import "./About.css";

const About = () => {
  const navigate = useNavigate();

  const handleExploreClick = () => {
    navigate("/Search");
  };

  return (
    <div className="about-page">
      {/* Navbar */}
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/User" className="nav-link">Sign In</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/Profile" className="nav-link">Profile</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Discover the World with TravelSniffer</h1>
          <p>
            Unleash your wanderlust with the best flight deals, sniffed out just for you.
          </p>
          <button className="cta-btn" onClick={handleExploreClick}>
            <FaSearch /> Explore Deals Now
          </button>
        </div>
      </section>

      {/* Main Content */}
      <main className="about-content">
        <section className="intro">
          <div className="section-icon">
            <FaPlaneDeparture />
          </div>
          <h2>About TravelSniffer</h2>
          <p>
            Welcome to <strong>TravelSniffer</strong>, your ultimate travel companion! We’re obsessed with making travel affordable and effortless. Our cutting-edge technology scours the web in real-time, pulling the best flight prices from trusted sources into one sleek platform. Whether it’s a spontaneous getaway or a dream vacation, we bring you unbeatable fares without the hassle of endless searching. Start your next adventure with us—and save big!
          </p>
        </section>

        <section className="mission">
          <div className="section-icon">
            <FaRocket />
          </div>
          <h2>Our Mission</h2>
          <p>
            We’re here to transform travel planning by sniffing out the lowest flight prices, so you don’t have to. At TravelSniffer, we believe everyone should explore the world without breaking the bank. Our platform saves you time and money by aggregating deals from across the internet, delivering transparency and convenience. From last-minute escapes to price alerts for your bucket-list destinations, we make travel dreams a reality.
          </p>
        </section>

        <section className="vision">
          <div className="section-icon">
            <FaUsers />
          </div>
          <h2>Our Vision</h2>
          <p>
            We dream of a world where finding cheap flights is as easy as a single click. TravelSniffer aims to be the global leader in travel deal hunting, blending innovation with a passion for exploration. Imagine a future where you’re instantly notified of price drops and can book with confidence—our vision is to make that happen. We’re building the ultimate tool to inspire and empower travelers everywhere.
          </p>
        </section>

        <section className="team">
          <h2>Meet the Crew</h2>
          <p className="team-intro">
            Our team is a blend of tech enthusiasts, travel lovers, and problem-solvers, united by a mission to make your journeys unforgettable—and affordable.
          </p>
          <div className="team-members">
            <div className="team-member">
              <img
                src="https://static.vecteezy.com/system/resources/thumbnails/000/241/161/small/girl-with-wavy-hair-and-glasses-vector.jpg"
                alt="Shilpi Saha"
                className="team-pic"
              />
              <h3>Shilpi Saha</h3>
              <p className="role">Lead Developer</p>
              <p className="bio">
                Shilpi is our tech genius, coding the magic that powers TravelSniffer. A travel buff herself, she’s dedicated to delivering the best deals to your screen.
              </p>
            </div>
            <div className="team-member">
              <img
                src="https://static.vecteezy.com/system/resources/thumbnails/004/899/833/small/beautiful-girl-with-blue-hair-avatar-of-woman-for-social-network-vector.jpg"
                alt="Anjana AS"
                className="team-pic"
              />
              <h3>Anjana AS</h3>
              <p className="role">Assistant Developer</p>
              <p className="bio">
                Anjana supports every step of TravelSniffer’s journey, ensuring our platform is as user-friendly as it is powerful.
              </p>
            </div>
          </div>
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
          <p className="footer-copyright">
            <span>Cheap flight searching from anywhere, to everywhere</span>
            © 2025 TravelSniffer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default About;