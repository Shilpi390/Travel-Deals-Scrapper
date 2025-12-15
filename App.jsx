// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import User from "./pages/User";
import Search from "./pages/Search"
import Profile from "./pages/Profile";
import Alerts from "./pages/Alert";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Security from "./pages/Security";
import Contact from "./pages/Contact";
import Settings from "./pages/Settings";
import ForgotPassword from "./pages/ForgotPassword";
import Admin from "./pages/Admin";
import Payment from "./pages/Payment";

function App() {
  return (
    <Router> {/* Single Router here */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/User" element={<User />} />
        <Route path="/Search" element={<Search />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/Alert" element={<Alerts />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/security" element={<Security />} />
        <Route path="/Contact" element={<Contact />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/forgot-Password" element={<ForgotPassword />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/payment" element={<Payment />} />
      </Routes>
    </Router>
  );
}

export default App;