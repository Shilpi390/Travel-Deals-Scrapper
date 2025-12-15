import React from "react";
import { Link } from "react-router-dom";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import "./Home.css";

const HomePage = () => {
  const mapStyles = { height: "400px", width: "90%", margin: "0 auto", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)" };
  const defaultCenter = { lat: 20.5937, lng: 78.9629 }; 

  const backgroundImg = "https://i.pinimg.com/736x/bf/fa/ea/bffaea544095dcc99de0c623df4f8855.jpg";
  const comparePriceImg = "https://cdn6.f-cdn.com/contestentries/456269/9610760/575ec84e5a4a2_thumb900.jpg";
  const priceAlertImg = "https://www.shutterstock.com/image-vector/megaphone-price-drop-speech-bubble-260nw-1917351476.jpg";
  const bookSmartImg = "https://img.freepik.com/premium-vector/smart-travel-logo-design-template_145155-1113.jpg";

  const locations = [
    {
      name: "India Gate, New Delhi",
      img: "https://i.pinimg.com/736x/85/54/d4/8554d45ac8bd7f15c9b7e132c93f46e9.jpg",
      flightPrice: "₹5,500",
      departureDate: "2025-04-01",
      stops: "Non-stop",
      arrivalTime: "10:30 AM",
      lat: 28.6129,
      lng: 77.2297,
    },
    {
      name: "Gateway of India, Mumbai",
      img: "https://i.pinimg.com/736x/c7/9f/84/c79f84c9c23611ae8850227bb4d4a73e.jpg",
      flightPrice: "₹4,000",
      departureDate: "2025-04-02",
      stops: "Non-stop",
      arrivalTime: "9:45 AM",
      lat: 18.922,
      lng: 72.8347,
    },
    {
      name: "Charminar, Hyderabad",
      img: "https://i.pinimg.com/736x/77/b5/fe/77b5fec82e7b170acbb39d27d255ad4b.jpg",
      flightPrice: "₹3,800",
      departureDate: "2025-04-03",
      stops: "Non-stop",
      arrivalTime: "11:15 AM",
      lat: 17.3616,
      lng: 78.4747,
    },
  ];

  const northeastDestinations = [
    {
      name: "Guwahati, Assam",
      img: "https://i.pinimg.com/736x/2e/dc/09/2edc09b843f796ca484e4e363b483831.jpg",
      flightPrice: "₹6,000",
    },
    {
      name: "Shillong, Meghalaya",
      img: "https://i.pinimg.com/736x/2a/04/c6/2a04c630f93c7c921870665d485225d5.jpg",
      flightPrice: "₹7,500",
    },
    {
      name: "Gangtok, Sikkim",
      img: "https://i.pinimg.com/736x/d9/e0/10/d9e010ab54b32bfe596569c4934a5d3c.jpg",
      flightPrice: "₹8,200",
    },
  ];

  const popularDestinations = [
    { name: "Goa", price: "₹3,200", img: "https://i.pinimg.com/736x/f7/e7/29/f7e72914fef0de3b5cd1bcf4298df252.jpg" },
    { name: "Kerala", price: "₹1,500", img: "https://i.pinimg.com/736x/c0/3c/1c/c03c1ce317c17041b7c5242976260a6c.jpg" },
    { name: "Chennai", price: "₹2,000", img: "https://i.pinimg.com/736x/1a/07/3a/1a073aef996a3dd18cea06a2dcb89901.jpg" },
  ];

  const testimonials = [
    { 
      name: "Priya S.", 
      text: "TravelSniffer found me a flight to Goa for half the price I expected! Amazing service!",
      img: "https://i.pinimg.com/736x/3b/98/a8/3b98a801c164047c409babc84a32ca16.jpg"
    },
    { 
      name: "Rahul M.", 
      text: "The price alerts saved me ₹2,000 on my Mumbai trip. Highly recommend!",
      img: "https://i.pinimg.com/736x/d2/51/b9/d251b9e72aad16348ba9be0809c52763.jpg" 
    },
    { 
      name: "Anita K.", 
      text: "So easy to use, and the deals are unbeatable. My go-to travel tool!",
      img: "https://i.pinimg.com/736x/73/3f/b3/733fb319a23158706659f8db593c800c.jpg" 
    },
  ];

  return (
    <div className="home-page">
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <Link to="/User" className="nav-link">Sign In</Link>
          <Link to="/Admin" className="nav-link">Admin</Link>
          <Link to="/about" className="nav-link">About Us</Link>
          <Link to="/Alert" className="nav-link">Alerts</Link>
        </nav>
      </header>

      <section className="hero" style={{ backgroundImage: `url(${backgroundImg})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Find Your Perfect Flight Deal</h1>
          <p>Compare prices, set alerts, and explore destinations—all in one place.</p>
          <Link to="/search" className="cta-button">Start Your Journey</Link>
        </div>
      </section>

      <section className="features">
        <h2>Why Choose TravelSniffer?</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <img src={comparePriceImg} alt="Compare Prices" className="feature-image" />
            <h3>Compare Prices</h3>
            <p>Find the cheapest flights from top airlines and platforms instantly.</p>
          </div>
          <div className="feature-card">
            <img src={priceAlertImg} alt="Set Price Alerts" className="feature-image" />
            <h3>Set Price Alerts</h3>
            <p>Stay updated with price drops for your dream destinations.</p>
          </div>
          <div className="feature-card">
            <img src={bookSmartImg} alt="Book Smart" className="feature-image" />
            <h3>Book Smart</h3>
            <p>Leverage real-time trends to book at the best time.</p>
          </div>
        </div>
      </section>

      <section className="map-section">
        <h2>Explore Top Destinations</h2>
        <LoadScript googleMapsApiKey="AIzaSyCNTJ3HgsdS6JJHiIg7zWwE-kMQ1Bj2nV4">
          <GoogleMap mapContainerStyle={mapStyles} zoom={5} center={defaultCenter}>
            {locations.map((location, index) => (
              <Marker key={index} position={{ lat: location.lat, lng: location.lng }} title={location.name} />
            ))}
          </GoogleMap>
        </LoadScript>
      </section>

      <section className="monuments">
        <h2>City Highlights</h2>
        <div className="monument-grid">
          {locations.map((location, index) => (
            <div key={index} className="monument-card">
              <img src={location.img} alt={location.name} className="monument-image" />
              <div className="monument-info">
                <h3>{location.name}</h3>
                <p><strong>Flight Price:</strong> {location.flightPrice}</p>
                <p><strong>Date:</strong> {location.departureDate}</p>
                <p><strong>Stops:</strong> {location.stops}</p>
                <p><strong>Arrival:</strong> {location.arrivalTime}</p>
                <Link to="/search" className="book-now">Book Now</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="northeast">
        <h2>Discover Northeast India</h2>
        <div className="northeast-grid">
          {northeastDestinations.map((dest, index) => (
            <div key={index} className="northeast-card">
              <img src={dest.img} alt={dest.name} className="northeast-image" />
              <div className="northeast-info">
                <h3>{dest.name}</h3>
                <p>Starting at: {dest.flightPrice}</p>
                <Link to="/search" className="explore-now">Explore</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="popular-destinations">
        <h2>Popular Destinations from Bengaluru</h2>
        <div className="destination-grid">
          {popularDestinations.map((dest, index) => (
            <div key={index} className="destination-card">
              <img src={dest.img} alt={dest.name} className="destination-image" />
              <div className="destination-info">
                <h3>{dest.name}</h3>
                <p>Starting at: {dest.price}</p>
                <Link to="/search" className="explore-now">Explore</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="testimonials">
        <h2>What Our Users Say</h2>
        <div className="testimonial-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <img src={testimonial.img} alt={`${testimonial.name}'s travel photo`} className="testimonial-image" />
              <div className="testimonial-content">
                <p className="testimonial-text">"{testimonial.text}"</p>
                <p className="testimonial-name">- {testimonial.name}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="newsletter">
        <h2>Stay Updated with Travel Deals</h2>
        <p>Subscribe to our newsletter for the latest offers and travel tips.</p>
        <form className="newsletter-form">
          <input type="email" placeholder="Enter your email" className="newsletter-input" />
          <button type="submit" className="newsletter-button">Subscribe</button>
        </form>
      </section>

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
            <br />© 2025 TravelSniffer. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;