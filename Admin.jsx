import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { FaPlane, FaUsers, FaSignInAlt, FaTicketAlt, FaSearch, FaEdit, FaTrash, FaTachometerAlt, FaSignOutAlt, FaDollarSign, FaUserCheck } from "react-icons/fa";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip as ChartTooltip, Legend } from "chart.js";
import { Tooltip } from "react-tooltip";
import "./Admin.css";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, ChartTooltip, Legend);

const Admin = () => {
  const [flights, setFlights] = useState([]);
  const [users, setUsers] = useState([]);
  const [loginStats, setLoginStats] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [newFlight, setNewFlight] = useState({
    airline: "",
    departure: "",
    destination: "",
    date: "",
    departureTime: "",
    arrivalTime: "",
    price: "",
    seatsAvailable: 50,
  });
  const [editFlight, setEditFlight] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [search, setSearch] = useState({ flights: "", users: "", bookings: "" });
  const [page, setPage] = useState({ flights: 1, users: 1, bookings: 1 });
  const itemsPerPage = 10;
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // Additional Stats
  const totalRevenue = bookings.reduce((sum, booking) => sum + (flights.find(f => f.id === booking.flightId)?.price || 0), 0);
  const activeUsers = users.filter(u => loginStats.some(l => l.userId === u.id)).length;

  // Memoize fetchAdminData with useCallback
  const fetchAdminData = useCallback(async () => {
    if (!token) {
      navigate("/User");
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [flightsRes, usersRes, loginRes, bookingsRes] = await Promise.all([
        axios.get("http://localhost:5000/api/admin/flights", { headers }),
        axios.get("http://localhost:5000/api/admin/users", { headers }),
        axios.get("http://localhost:5000/api/admin/login-stats", { headers }),
        axios.get("http://localhost:5000/api/admin/bookings", { headers }),
      ]);
      setFlights(flightsRes.data);
      setUsers(usersRes.data);
      setLoginStats(loginRes.data);
      setBookings(bookingsRes.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch data");
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/User");
      }
    } finally {
      setLoading(false);
    }
  }, [token, navigate]); // Dependencies: token and navigate

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]); // Depend on fetchAdminData

  const handleAddFlight = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/admin/flights", newFlight, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFlights([...flights, res.data]);
      setNewFlight({
        airline: "",
        departure: "",
        destination: "",
        date: "",
        departureTime: "",
        arrivalTime: "",
        price: "",
        seatsAvailable: 50,
      });
      setSuccess("Flight added successfully! Available in Search.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add flight");
    }
  };

  const handleEditFlight = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`http://localhost:5000/api/admin/flights/${editFlight.id}`, editFlight, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFlights(flights.map((f) => (f.id === editFlight.id ? res.data : f)));
      setEditFlight(null);
      setSuccess("Flight updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update flight");
    }
  };

  const handleDeleteFlight = async (id) => {
    if (window.confirm("Are you sure you want to delete this flight?")) {
      try {
        await axios.delete(`http://localhost:5000/api/admin/flights/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFlights(flights.filter((f) => f.id !== id));
        setSuccess("Flight deleted successfully!");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to delete flight");
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await axios.delete(`http://localhost:5000/api/admin/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(users.filter((u) => u.id !== id));
        setSuccess("User deleted successfully!");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to delete user");
      }
    }
  };

  const handleInputChange = (e, setState) => {
    const { name, value } = e.target;
    setState((prev) => ({ ...prev, [name]: value }));
  };

  const filterData = (data, query) => {
    return data.filter((item) =>
      Object.values(item).some((val) =>
        val && val.toString().toLowerCase().includes(query.toLowerCase())
      )
    );
  };

  const paginateData = (data, pageNum) => {
    const start = (pageNum - 1) * itemsPerPage;
    return data.slice(start, start + itemsPerPage);
  };

  const chartData = {
    labels: loginStats.map((stat) => new Date(stat.timestamp).toLocaleDateString()),
    datasets: [{
      label: "Login Activity",
      data: loginStats.map((_, i) => i + 1),
      borderColor: "#3498db",
      backgroundColor: "rgba(52, 152, 219, 0.2)",
      fill: true,
    }],
  };

  return (
    <div className="admin-dashboard">
      <header className="navbar">
        <h1 className="logo">TravelSniffer Admin</h1>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/Search" className="nav-link">Search</Link>
          <Link to="/User" className="nav-link">Sign In</Link>
          <Link to="/About" className="nav-link">About</Link>
        </nav>
      </header>

      <div className="admin-container">
        <aside className="sidebar">
          <div className="sidebar-header">
            <FaTachometerAlt className="sidebar-icon" />
            <h2>Admin Dashboard</h2>
          </div>
          <nav className="sidebar-nav">
            {["overview", "flights", "users", "bookings"].map((tab) => (
              <button
                key={tab}
                className={activeTab === tab ? "sidebar-tab active" : "sidebar-tab"}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "overview" && <FaTachometerAlt />}
                {tab === "flights" && <FaPlane />}
                {tab === "users" && <FaUsers />}
                {tab === "bookings" && <FaTicketAlt />}
                <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
              </button>
            ))}
            <button
              className="sidebar-tab logout"
              onClick={() => { localStorage.removeItem("token"); navigate("/User"); }}
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <main className="admin-main">
          {loading && <div className="loading-overlay">Loading...</div>}
          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}

          {activeTab === "overview" && (
            <section className="overview">
              <h2>Dashboard Overview</h2>
              <div className="stats-grid">
                <div className="stat-card" data-tooltip-id="tooltip" data-tooltip-content="Total flights available (API + Manual)">
                  <FaPlane className="stat-icon" /><h3>Flights</h3><p>{flights.length}</p>
                </div>
                <div className="stat-card" data-tooltip-id="tooltip" data-tooltip-content="Registered users">
                  <FaUsers className="stat-icon" /><h3>Users</h3><p>{users.length}</p>
                </div>
                <div className="stat-card" data-tooltip-id="tooltip" data-tooltip-content="Login events">
                  <FaSignInAlt className="stat-icon" /><h3>Logins</h3><p>{loginStats.length}</p>
                </div>
                <div className="stat-card" data-tooltip-id="tooltip" data-tooltip-content="Flight bookings">
                  <FaTicketAlt className="stat-icon" /><h3>Bookings</h3><p>{bookings.length}</p>
                </div>
                <div className="stat-card" data-tooltip-id="tooltip" data-tooltip-content="Total revenue from bookings (in Rupees)">
                  <FaDollarSign className="stat-icon" /><h3>Revenue</h3><p>₹{totalRevenue.toLocaleString()}</p>
                </div>
                <div className="stat-card" data-tooltip-id="tooltip" data-tooltip-content="Users with recent login activity">
                  <FaUserCheck className="stat-icon" /><h3>Active Users</h3><p>{activeUsers}</p>
                </div>
              </div>
              <div className="chart-container">
                <h2>Login Activity Over Time</h2>
                <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </section>
          )}

          {activeTab === "flights" && (
            <section className="flights-section">
              <h2>Manage Flights</h2>
              <div className="search-bar">
                <FaSearch /><input type="text" placeholder="Search flights..." value={search.flights} onChange={(e) => setSearch({ ...search, flights: e.target.value })} />
              </div>
              <form onSubmit={handleAddFlight} className="flight-form">
                {Object.entries(newFlight).map(([key, value]) => (
                  <input
                    key={key}
                    type={key === "date" ? "date" : key === "price" || key === "seatsAvailable" ? "number" : "text"}
                    name={key}
                    placeholder={key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1")}
                    value={value}
                    onChange={(e) => handleInputChange(e, setNewFlight)}
                    required
                  />
                ))}
                <button type="submit" className="add-btn">Add Flight</button>
              </form>
              <div className="flights-table">
                <table>
                  <thead>
                    <tr>
                      <th>Airline</th><th>Route</th><th>Date</th><th>Departure Time</th><th>Arrival Time</th><th>Price</th><th>Seats</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginateData(filterData(flights, search.flights), page.flights).map((flight) => (
                      <tr key={flight.id}>
                        <td>{flight.airline}</td>
                        <td>{flight.departure} → {flight.destination}</td>
                        <td>{flight.date}</td>
                        <td>{flight.departureTime}</td>
                        <td>{flight.arrivalTime}</td>
                        <td>₹{flight.price.toLocaleString()}</td>
                        <td>{flight.seatsAvailable}</td>
                        <td>
                          <button onClick={() => setEditFlight(flight)} className="edit-btn" data-tooltip-id="tooltip" data-tooltip-content="Edit flight"><FaEdit /></button>
                          <button onClick={() => handleDeleteFlight(flight.id)} className="delete-btn" data-tooltip-id="tooltip" data-tooltip-content="Delete flight"><FaTrash /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="pagination">
                  <button onClick={() => setPage({ ...page, flights: page.flights - 1 })} disabled={page.flights === 1}>Previous</button>
                  <span>Page {page.flights} of {Math.ceil(filterData(flights, search.flights).length / itemsPerPage)}</span>
                  <button onClick={() => setPage({ ...page, flights: page.flights + 1 })} disabled={page.flights >= Math.ceil(filterData(flights, search.flights).length / itemsPerPage)}>Next</button>
                </div>
              </div>
              {editFlight && (
                <div className="modal">
                  <div className="modal-content">
                    <h3>Edit Flight</h3>
                    <form onSubmit={handleEditFlight} className="flight-form">
                      {Object.entries(editFlight).map(([key, value]) => (
                        key !== "id" && (
                          <input
                            key={key}
                            type={key === "date" ? "date" : key === "price" || key === "seatsAvailable" ? "number" : "text"}
                            name={key}
                            value={value}
                            onChange={(e) => handleInputChange(e, setEditFlight)}
                            required
                          />
                        )
                      ))}
                      <button type="submit" className="add-btn">Save Changes</button>
                      <button type="button" onClick={() => setEditFlight(null)} className="cancel-btn">Cancel</button>
                    </form>
                  </div>
                </div>
              )}
            </section>
          )}

          {activeTab === "users" && (
            <section className="users-section">
              <h2>Manage Users</h2>
              <div className="search-bar">
                <FaSearch /><input type="text" placeholder="Search users..." value={search.users} onChange={(e) => setSearch({ ...search, users: e.target.value })} />
              </div>
              <div className="users-table">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Email</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {paginateData(filterData(users, search.users), page.users).map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.email}</td>
                        <td>
                          <button onClick={() => handleDeleteUser(user.id)} className="delete-btn" data-tooltip-id="tooltip" data-tooltip-content="Delete user"><FaTrash /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="pagination">
                  <button onClick={() => setPage({ ...page, users: page.users - 1 })} disabled={page.users === 1}>Previous</button>
                  <span>Page {page.users} of {Math.ceil(filterData(users, search.users).length / itemsPerPage)}</span>
                  <button onClick={() => setPage({ ...page, users: page.users + 1 })} disabled={page.users >= Math.ceil(filterData(users, search.users).length / itemsPerPage)}>Next</button>
                </div>
              </div>
            </section>
          )}

          {activeTab === "bookings" && (
            <section className="bookings-section">
              <h2>Flight Bookings</h2>
              <div className="search-bar">
                <FaSearch /><input type="text" placeholder="Search bookings..." value={search.bookings} onChange={(e) => setSearch({ ...search, bookings: e.target.value })} />
              </div>
              <div className="bookings-table">
                <table>
                  <thead>
                    <tr><th>Booking ID</th><th>Flight ID</th><th>User ID</th><th>Timestamp</th><th>Price</th></tr>
                  </thead>
                  <tbody>
                    {paginateData(filterData(bookings, search.bookings), page.bookings).map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>{booking.flightId}</td>
                        <td>{booking.userId}</td>
                        <td>{new Date(booking.timestamp).toLocaleString()}</td>
                        <td>₹{(flights.find(f => f.id === booking.flightId)?.price || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="pagination">
                  <button onClick={() => setPage({ ...page, bookings: page.bookings - 1 })} disabled={page.bookings === 1}>Previous</button>
                  <span>Page {page.bookings} of {Math.ceil(filterData(bookings, search.bookings).length / itemsPerPage)}</span>
                  <button onClick={() => setPage({ ...page, bookings: page.bookings + 1 })} disabled={page.bookings >= Math.ceil(filterData(bookings, search.bookings).length / itemsPerPage)}>Next</button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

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
      <Tooltip id="tooltip" />
    </div>
  );
};

export default Admin;