import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Payment.css";

const Payment = () => {
  const { state } = useLocation();
  const { deal } = state || {};
  const navigate = useNavigate();

  const [numPassengers, setNumPassengers] = useState(1);
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);
  const [passengerData, setPassengerData] = useState(
    Array(1).fill({
      title: "Mr.",
      fullName: "",
      email: "",
      phone: "",
      seatNumber: "",
    })
  );
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    upiId: "",
    netBankingBank: "",
    walletType: "",
  });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  if (!deal) {
    return <p>No flight selected. Please go back to the search page.</p>;
  }

  const availableSeats = deal.seatsAvailable || 50;
  const seatOptions = Array.from({ length: availableSeats }, (_, i) => `A${i + 1}`);

  const handleNumPassengersChange = (e) => {
    const count = parseInt(e.target.value, 10);
    if (count > availableSeats) {
      setError(`Only ${availableSeats} seats are available.`);
      return;
    }
    setNumPassengers(count);
    setPassengerData(
      Array(count)
        .fill()
        .map((_, i) =>
          passengerData[i] || {
            title: "Mr.",
            fullName: "",
            email: "",
            phone: "",
            seatNumber: "",
          }
        )
    );
    setCurrentPassengerIndex(0); // Reset to first passenger
    setError(null);
  };

  const handlePassengerChange = (e) => {
    const { name, value } = e.target;
    setPassengerData((prev) =>
      prev.map((p, i) =>
        i === currentPassengerIndex
          ? {
              ...p,
              [name]:
                name === "phone" && value.startsWith("+")
                  ? value
                  : name === "phone"
                  ? `+91${value.replace(/^\+91/, "")}` // Optional country code
                  : value,
            }
          : p
      )
    );
  };

  const handleSeatSelect = (seat) => {
    setPassengerData((prev) =>
      prev.map((p, i) =>
        i === currentPassengerIndex
          ? { ...p, seatNumber: seat }
          : p.seatNumber === seat
          ? { ...p, seatNumber: "" } // Clear duplicate
          : p
      )
    );
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    if (name === "cardNumber") {
      const formattedValue = value
        .replace(/\D/g, "")
        .replace(/(\d{4})/g, "$1 ")
        .trim()
        .slice(0, 19); // Max 16 digits + 3 spaces
      setPaymentData((prev) => ({ ...prev, [name]: formattedValue }));
    } else {
      setPaymentData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = () => {
    for (let i = 0; i < numPassengers; i++) {
      const p = passengerData[i];
      if (!p.fullName || !p.email || !p.phone || !p.seatNumber) {
        setError(`All details, including seat number, for Passenger ${i + 1} are required.`);
        return false;
      }
    }
    if (!termsAccepted) {
      setError("Please accept the terms and conditions.");
      return false;
    }
    if (paymentMethod === "card") {
      if (!paymentData.cardNumber.replace(/\s/g, "").match(/^\d{16}$/)) {
        setError("Card number must be 16 digits.");
        return false;
      }
      if (!paymentData.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
        setError("Expiry must be in MM/YY format.");
        return false;
      }
      if (!paymentData.cvv.match(/^\d{3}$/)) {
        setError("CVV must be 3 digits.");
        return false;
      }
    } else if (paymentMethod === "upi") {
      if (!paymentData.upiId.match(/^[a-zA-Z0-9]+@[a-zA-Z]+$/)) {
        setError("Invalid UPI ID (e.g., user@upi).");
        return false;
      }
    }
    return true;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please sign in to book a flight.");

      const bookingData = {
        flightId: deal.id,
        userId: JSON.parse(atob(token.split(".")[1])).userId,
        passenger: passengerData,
        amount: deal.price * numPassengers,
        paymentMethod,
      };
      console.log("Booking data:", bookingData);

      const response = await axios.post(
        "http://localhost:5000/api/bookings",
        bookingData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Booking response:", response.data);

      setSuccess("Booking successful! Redirecting to your profile...");
      setTimeout(() => navigate("/profile"), 3000);
    } catch (err) {
      console.error("Payment error:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextPassenger = () => {
    if (currentPassengerIndex < numPassengers - 1) {
      setCurrentPassengerIndex(currentPassengerIndex + 1);
    }
  };

  const prevPassenger = () => {
    if (currentPassengerIndex > 0) {
      setCurrentPassengerIndex(currentPassengerIndex - 1);
    }
  };

  return (
    <div className="payment-page">
      <header className="navbar">
        <h1 className="logo">TravelSniffer</h1>
        <nav className="nav-links">
          <button onClick={() => navigate("/Search")} className="nav-link">
            Back to Search
          </button>
          <button onClick={() => navigate("/profile")} className="nav-link">
            Profile
          </button>
        </nav>
      </header>

      <main className="payment-content">
        <h1>Complete Your Booking</h1>
        <div className="payment-container">
          {/* Flight Summary */}
          <section className="flight-summary">
            <h2>Flight Details</h2>
            <div className="flight-card">
              <p><strong>{deal.airline}</strong></p>
              <p>{deal.departure} → {deal.destination}</p>
              <p>Date: {deal.date}</p>
              <p>Depart: {deal.departureTime} | Arrive: {deal.arrivalTime}</p>
              <p>Duration: {deal.duration}</p>
              <p>Seats Available: {availableSeats}</p>
              <p className="price">₹{(deal.price * numPassengers).toLocaleString()}</p>
            </div>
            <div className="price-breakdown">
              <p>Base Fare: ₹{(deal.price * 0.8 * numPassengers).toLocaleString()}</p>
              <p>Taxes & Fees: ₹{(deal.price * 0.2 * numPassengers).toLocaleString()}</p>
              <p><strong>Total: ₹{(deal.price * numPassengers).toLocaleString()}</strong></p>
            </div>
          </section>

          {/* Passenger Details */}
          <section className="passenger-details">
            <h2>Passenger Details</h2>
            <div className="form-group">
              <label>Number of Passengers</label>
              <select value={numPassengers} onChange={handleNumPassengersChange}>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n} disabled={n > availableSeats}>
                    {n} Passenger{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="passenger-form">
              <h3>Passenger {currentPassengerIndex + 1} of {numPassengers}</h3>
              <div className="form-group">
                <label>Title</label>
                <select
                  name="title"
                  value={passengerData[currentPassengerIndex].title}
                  onChange={handlePassengerChange}
                >
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Mrs.">Mrs.</option>
                </select>
              </div>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="e.g., John Doe"
                  value={passengerData[currentPassengerIndex].fullName}
                  onChange={handlePassengerChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="e.g., john.doe@example.com"
                  value={passengerData[currentPassengerIndex].email}
                  onChange={handlePassengerChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="e.g., +91 98765 43210"
                  value={passengerData[currentPassengerIndex].phone}
                  onChange={handlePassengerChange}
                  required
                />
              </div>
              <div className="form-group seat-selection">
                <label>Seat Number *</label>
                <div className="seat-map">
                  {seatOptions.map((seat) => {
                    const isTaken = passengerData.some(
                      (p, i) => p.seatNumber === seat && i !== currentPassengerIndex
                    );
                    const isSelected = passengerData[currentPassengerIndex].seatNumber === seat;
                    return (
                      <button
                        key={seat}
                        type="button"
                        className={`seat ${isTaken ? "taken" : ""} ${isSelected ? "selected" : ""}`}
                        onClick={() => !isTaken && handleSeatSelect(seat)}
                        disabled={isTaken}
                      >
                        {seat}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="passenger-navigation">
                <button
                  type="button"
                  onClick={prevPassenger}
                  disabled={currentPassengerIndex === 0}
                  className="nav-btn"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={nextPassenger}
                  disabled={currentPassengerIndex === numPassengers - 1}
                  className="nav-btn"
                >
                  Next
                </button>
              </div>
            </div>
          </section>

          {/* Payment Options */}
          <section className="payment-options">
            <h2>Payment Method</h2>
            <div className="payment-tabs">
              {["card", "upi", "netBanking", "wallet"].map((method) => (
                <button
                  key={method}
                  className={`tab ${paymentMethod === method ? "active" : ""}`}
                  onClick={() => setPaymentMethod(method)}
                >
                  {method === "card"
                    ? "Credit/Debit Card"
                    : method === "upi"
                    ? "UPI"
                    : method === "netBanking"
                    ? "Net Banking"
                    : "Wallet"}
                </button>
              ))}
            </div>

            <form onSubmit={handlePayment} className="payment-form">
              {paymentMethod === "card" && (
                <>
                  <div className="form-group">
                    <label>Card Number *</label>
                    <input
                      type="text"
                      name="cardNumber"
                      placeholder="e.g., 1234 5678 9012 3456"
                      value={paymentData.cardNumber}
                      onChange={handlePaymentChange}
                      maxLength="19"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date *</label>
                      <input
                        type="text"
                        name="expiry"
                        placeholder="MM/YY"
                        value={paymentData.expiry}
                        onChange={handlePaymentChange}
                        maxLength="5"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV *</label>
                      <input
                        type="text"
                        name="cvv"
                        placeholder="e.g., 123"
                        value={paymentData.cvv}
                        onChange={handlePaymentChange}
                        maxLength="3"
                        required
                      />
                    </div>
                  </div>
                </>
              )}
              {paymentMethod === "upi" && (
                <div className="form-group">
                  <label>UPI ID *</label>
                  <input
                    type="text"
                    name="upiId"
                    placeholder="e.g., yourname@upi"
                    value={paymentData.upiId}
                    onChange={handlePaymentChange}
                    required
                  />
                </div>
              )}
              {paymentMethod === "netBanking" && (
                <div className="form-group">
                  <label>Select Bank *</label>
                  <select
                    name="netBankingBank"
                    value={paymentData.netBankingBank}
                    onChange={handlePaymentChange}
                    required
                  >
                    <option value="">-- Select Bank --</option>
                    <option value="sbi">State Bank of India</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="axis">Axis Bank</option>
                  </select>
                </div>
              )}
              {paymentMethod === "wallet" && (
                <div className="form-group">
                  <label>Select Wallet *</label>
                  <select
                    name="walletType"
                    value={paymentData.walletType}
                    onChange={handlePaymentChange}
                    required
                  >
                    <option value="">-- Select Wallet --</option>
                    <option value="paytm">Paytm</option>
                    <option value="phonepe">PhonePe</option>
                    <option value="amazonpay">Amazon Pay</option>
                  </select>
                </div>
              )}

              <div className="terms">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={() => setTermsAccepted(!termsAccepted)}
                />
                <label htmlFor="terms">
                  I agree to the <a href="#">Terms & Conditions</a> and{" "}
                  <a href="#">Privacy Policy</a>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || !termsAccepted}
                className="pay-btn"
              >
                {loading
                  ? "Processing..."
                  : `Pay ₹${(deal.price * numPassengers).toLocaleString()}`}
              </button>
            </form>
          </section>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}
      </main>
    </div>
  );
};

export default Payment;