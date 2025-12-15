const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
const PORT = 5000;
const SECRET_KEY = "your-secret-key"; // Replace with a secure key in production

// API Keys 
const FLIGHTAPI_KEY = "";
const AMADEUS_API_KEY = "52QQiXfCmJiBaZ6j37dT0H51P2VcMLVl";
const AMADEUS_API_SECRET = "ekDVPbcpriVY6C7d";
const SERPAPI_KEY = "35b9a9c86d7b8dfdd1e7db09b3024eefda9079ffc203e71370b4873a66fdd8f5";

app.use(cors({ origin: "http://localhost:3000" }));
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Database Setup
const db = new sqlite3.Database("./travelsniffer.db", (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
  } else {
    console.log("Connected to SQLite database.");
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          avatar TEXT,
          alerts INTEGER DEFAULT 0,
          dealsViewed INTEGER DEFAULT 0,
          isAdmin INTEGER DEFAULT 0
        )`);
      db.run(`
        CREATE TABLE IF NOT EXISTS alerts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER,
          departure TEXT NOT NULL,
          destination TEXT NOT NULL,
          price REAL,
          date TEXT NOT NULL,
          FOREIGN KEY (userId) REFERENCES users(id)
        )`);
      db.run(`
        CREATE TABLE IF NOT EXISTS history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER,
          flightId TEXT,
          fromCity TEXT NOT NULL,
          toCity TEXT NOT NULL,
          price REAL NOT NULL,
          viewed TEXT NOT NULL,
          FOREIGN KEY (userId) REFERENCES users(id),
          FOREIGN KEY (flightId) REFERENCES flights(id)
        )`);
      db.run(`
        CREATE TABLE IF NOT EXISTS password_resets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT NOT NULL,
          token TEXT NOT NULL,
          expires INTEGER NOT NULL,
          UNIQUE(email)
        )`);
      db.run(`
        CREATE TABLE IF NOT EXISTS flights (
          id TEXT PRIMARY KEY,
          airline TEXT NOT NULL,
          departure TEXT NOT NULL,
          destination TEXT NOT NULL,
          date TEXT NOT NULL,
          departureTime TEXT NOT NULL,
          arrivalTime TEXT NOT NULL,
          price REAL NOT NULL,
          seatsAvailable INTEGER DEFAULT 50
        )`);
      db.run(`
        CREATE TABLE IF NOT EXISTS bookings (
          id TEXT PRIMARY KEY,
          flightId TEXT,
          userId INTEGER,
          passenger TEXT,
          amount REAL,
          timestamp TEXT,
          paymentMethod TEXT,
          FOREIGN KEY (flightId) REFERENCES flights(id),
          FOREIGN KEY (userId) REFERENCES users(id)
        )`);
      db.run(`
        CREATE TABLE IF NOT EXISTS login_stats (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          userId INTEGER,
          email TEXT,
          timestamp TEXT,
          FOREIGN KEY (userId) REFERENCES users(id)
        )`);

      // Seed Admin User
      db.get("SELECT COUNT(*) as count FROM users WHERE isAdmin = 1", (err, row) => {
        if (err) console.error("Error checking admin count:", err.message);
        else if (row.count === 0) {
          bcrypt.hash("admin123", 10, (err, hashedPassword) => {
            if (err) console.error("Error hashing admin password:", err);
            else {
              db.run(
                "INSERT INTO users (name, email, password, isAdmin) VALUES (?, ?, ?, ?)",
                ["Admin", "admin@gmail.com", hashedPassword, 1],
                (err) => {
                  if (err) console.error("Error seeding admin:", err.message);
                  else console.log("Seeded admin user: admin@gmail.com");
                }
              );
            }
          });
        }
      });
    });
  }
});

// Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized: No token provided" });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
};

const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized: No token provided" });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    db.get("SELECT isAdmin FROM users WHERE id = ?", [decoded.userId], (err, row) => {
      if (err || !row || row.isAdmin !== 1) {
        return res.status(403).json({ error: "Forbidden: Admin access required" });
      }
      req.userId = decoded.userId;
      next();
    });
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
};

// Amadeus Token
async function getAmadeusToken() {
  try {
    const response = await axios.post(
      "https://test.api.amadeus.com/v1/security/oauth2/token",
      `grant_type=client_credentials&client_id=${AMADEUS_API_KEY}&client_secret=${AMADEUS_API_SECRET}`,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    return response.data.access_token;
  } catch (error) {
    console.error("Error getting Amadeus token:", error.response?.data || error.message);
    return null;
  }
}

// Flights Endpoint (Remains Authenticated)
app.get("/api/flights", authMiddleware, (req, res) => {
  const { departure, destination, date } = req.query;
  let query = "SELECT * FROM flights WHERE seatsAvailable > 0";
  const params = [];

  if (departure) {
    query += " AND departure = ?";
    params.push(departure);
  }
  if (destination) {
    query += " AND destination = ?";
    params.push(destination);
  }
  if (date) {
    query += " AND date = ?";
    params.push(date);
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error("Error fetching flights:", err.message);
      return res.status(500).json({ error: "Error fetching flights" });
    }
    res.json(rows);
  });
});

// Replace the existing /api/deals endpoint with this updated version
app.get("/api/deals", async (req, res) => {
  const { departure, destination, date } = req.query;
  if (!departure || !destination || !date) {
    return res.status(400).json({ error: "Departure, destination, and date are required" });
  }

  let allDeals = [];

  // Fetch from flights table first
  db.all(
    "SELECT * FROM flights WHERE departure = ? AND destination = ? AND date = ? AND seatsAvailable > 0",
    [departure, destination, date],
    (err, rows) => {
      if (err) {
        console.error("Error fetching DB flights:", err.message);
      } else {
        allDeals = rows.map((row) => ({
          id: row.id,
          airline: row.airline,
          departure: row.departure,
          destination: row.destination,
          date: row.date,
          departureTime: row.departureTime,
          arrivalTime: row.arrivalTime,
          price: row.price,
          currency: "INR", // Assuming DB stores in INR
          seatsAvailable: row.seatsAvailable,
          source: "Database",
        }));
      }

      // FlightAPI
      axios
        .get(`https://api.flightapi.io/onewaytrip/${FLIGHTAPI_KEY}/${departure}/${destination}/${date}/1/0/0/Economy/INR`)
        .then((response) => {
          const flightApiData = response.data.itineraries || [];
          const flightApiDeals = flightApiData.map((itinerary) => {
            const pricing = itinerary.pricing_options[0];
            const segment = pricing.items[0].fares[0].segment_id.split("-");
            const departureTime = segment[2].slice(-4, -2) + ":" + segment[2].slice(-2);
            const arrivalTime = segment[4].slice(-4, -2) + ":" + segment[4].slice(-2);
            const airline = "IndiGo"; // Hardcoded; adjust if API provides airline
            return {
              id: `flightapi-${itinerary.id}`,
              airline,
              departure,
              destination,
              date,
              departureTime,
              arrivalTime,
              price: pricing.price.amount,
              currency: "INR", // Explicitly set to INR
              layover: 0,
              duration: itinerary.duration || calculateDuration(departureTime, arrivalTime),
              source: "FlightAPI",
            };
          });
          allDeals = allDeals.concat(flightApiDeals);
        })
        .catch((error) => {
          console.error("FlightAPI error:", error.response?.data || error.message);
        })
        .then(() => {
          // Amadeus
          getAmadeusToken()
            .then((amadeusToken) => {
              if (amadeusToken) {
                return axios.get("https://test.api.amadeus.com/v2/shopping/flight-offers", {
                  headers: { Authorization: `Bearer ${amadeusToken}` },
                  params: {
                    originLocationCode: departure,
                    destinationLocationCode: destination,
                    departureDate: date,
                    adults: 1,
                    max: 5,
                    currencyCode: "INR", // Added to enforce INR
                  },
                });
              }
            })
            .then((amadeusResponse) => {
              if (amadeusResponse) {
                const amadeusData = amadeusResponse.data.data || [];
                const dictionaries = amadeusResponse.data.dictionaries || {};
                const amadeusDeals = amadeusData.map((offer) => {
                  const itinerary = offer.itineraries[0].segments[0];
                  const departureTime = itinerary.departure.at.split("T")[1].slice(0, 5);
                  const arrivalTime = itinerary.arrival.at.split("T")[1].slice(0, 5);
                  const duration = offer.itineraries[0].duration.replace("PT", "").toLowerCase();
                  const airline = dictionaries.carriers[offer.validatingAirlineCodes[0]] || "Unknown";
                  return {
                    id: `amadeus-${offer.id}`,
                    airline,
                    departure: itinerary.departure.iataCode,
                    destination: itinerary.arrival.iataCode,
                    date,
                    departureTime,
                    arrivalTime,
                    price: parseFloat(offer.price.total),
                    currency: offer.price.currency || "INR", // Default to INR if not specified
                    layover: offer.itineraries[0].segments.length - 1,
                    duration,
                    source: "Amadeus",
                  };
                });
                allDeals = allDeals.concat(amadeusDeals);
              }
            })
            .catch((error) => {
              console.error("Amadeus error:", error.response?.data || error.message);
            })
            .then(() => {
              // SerpApi
              axios
                .get("https://serpapi.com/search", {
                  params: {
                    engine: "google_flights",
                    api_key: SERPAPI_KEY,
                    departure_id: departure,
                    arrival_id: destination,
                    outbound_date: date,
                    currency: "INR", // Explicitly set to INR
                    type: "2",
                  },
                })
                .then((serpApiResponse) => {
                  const serpApiData = serpApiResponse.data.flights || [];
                  const serpApiDeals = serpApiData.map((flight, index) => {
                    const airline = flight.airline || "Unknown";
                    return {
                      id: `serpapi-${index}`,
                      airline,
                      departure,
                      destination,
                      date,
                      departureTime: flight.departure_time || "N/A",
                      arrivalTime: flight.arrival_time || "N/A",
                      price: flight.price ? parseFloat(flight.price.replace(/[^0-9.]/g, "")) : null,
                      currency: "INR", // Explicitly set to INR
                      layover: flight.layovers ? flight.layovers.length : 0,
                      duration: flight.duration || "N/A",
                      source: "SerpApi",
                    };
                  });
                  allDeals = allDeals.concat(serpApiDeals);
                })
                .catch((error) => {
                  console.error("SerpApi error:", error.response?.data || error.message);
                })
                .finally(() => {
                  // Store new flights in DB
                  allDeals.forEach((deal) => {
                    db.run(
                      "INSERT OR IGNORE INTO flights (id, airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                      [deal.id, deal.airline, deal.departure, deal.destination, deal.date, deal.departureTime, deal.arrivalTime, deal.price, deal.seatsAvailable || 50],
                      (err) => {
                        if (err) console.error("Error storing flight:", err.message);
                      }
                    );
                  });

                  const uniqueDeals = Array.from(
                    new Map(allDeals.map((deal) => [`${deal.departureTime}-${deal.arrivalTime}-${deal.price}`, deal])).values()
                  ).sort((a, b) => (a.price || Infinity) - (b.price || Infinity));

                  res.json(uniqueDeals.length ? uniqueDeals : []);
                });
            });
        });
    }
  );
});
// Calculate Duration Helper
function calculateDuration(departureTime, arrivalTime) {
  if (!departureTime || !arrivalTime) return "N/A";
  const [depHours, depMinutes] = departureTime.split(":").map(Number);
  const [arrHours, arrMinutes] = arrivalTime.split(":").map(Number);
  let minutes = (arrHours * 60 + arrMinutes) - (depHours * 60 + depMinutes);
  if (minutes < 0) minutes += 24 * 60;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

// Sign-Up
app.post("/api/signup", (req, res) => {
  const { name, email, password, avatar } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  db.get("SELECT email FROM users WHERE email = ?", [email], (err, row) => {
    if (err) return res.status(500).json({ error: "Internal server error" });
    if (row) return res.status(409).json({ error: "Email already registered" });

    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) return res.status(500).json({ error: "Internal server error" });
      const avatarUrl = avatar || "https://wallpapers.com/images/hd/cute-avatar-profile-picture-23yuqpb8wz1dqqqv.jpg";
      db.run(
        "INSERT INTO users (name, email, password, avatar) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, avatarUrl],
        function (err) {
          if (err) return res.status(500).json({ error: "Failed to create user" });
          const token = jwt.sign({ userId: this.lastID }, SECRET_KEY, { expiresIn: "1h" });
          res.status(201).json({
            message: "Sign Up Successful!",
            token,
            redirectTo: "/Search",
            user: { id: this.lastID, name, email, avatar: avatarUrl },
          });
        }
      );
    });
  });
});

// Sign-In with Login Stats
app.post("/api/signin", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  db.get(
    "SELECT id, name, email, password, avatar, alerts, dealsViewed, isAdmin FROM users WHERE email = ?",
    [email],
    (err, user) => {
      if (err) return res.status(500).json({ error: "Internal server error" });
      if (!user) return res.status(401).json({ error: "Invalid email or password" });

      bcrypt.compare(password, user.password, (err, match) => {
        if (err) return res.status(500).json({ error: "Internal server error" });
        if (!match) return res.status(401).json({ error: "Invalid email or password" });

        const token = jwt.sign({ userId: user.id }, SECRET_KEY, { expiresIn: "1h" });
        db.run(
          "INSERT INTO login_stats (userId, email, timestamp) VALUES (?, ?, ?)",
          [user.id, email, new Date().toISOString()],
          (err) => {
            if (err) console.error("Error logging login:", err.message);
          }
        );
        const redirectTo = user.isAdmin === 1 ? "/Admin" : "/Search";
        res.status(200).json({
          message: "Sign In Successful!",
          token,
          redirectTo,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar || "https://wallpapers.com/images/hd/cute-avatar-profile-picture-23yuqpb8wz1dqqqv.jpg",
            stats: { alerts: user.alerts, dealsViewed: user.dealsViewed },
          },
        });
      });
    }
  );
});

// Login (Settings.jsx Compatibility)
app.post("/api/users/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  db.get(
    "SELECT id, name, email, password, avatar, alerts, dealsViewed, isAdmin FROM users WHERE email = ?",
    [email],
    (err, user) => {
      if (err) return res.status(500).json({ error: "Internal server error" });
      if (!user) return res.status(401).json({ error: "Invalid email or password" });

      bcrypt.compare(password, user.password, (err, match) => {
        if (err) return res.status(500).json({ error: "Internal server error" });
        if (!match) return res.status(401).json({ error: "Invalid email or password" });

        const token = jwt.sign({ userId: user.id }, SECRET_KEY, { expiresIn: "1h" });
        db.run(
          "INSERT INTO login_stats (userId, email, timestamp) VALUES (?, ?, ?)",
          [user.id, email, new Date().toISOString()],
          (err) => {
            if (err) console.error("Error logging login:", err.message);
          }
        );
        const redirectTo = user.isAdmin === 1 ? "/Admin" : "/Search";
        res.status(200).json({
          token,
          redirectTo,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar || "https://wallpapers.com/images/hd/cute-avatar-profile-picture-23yuqpb8wz1dqqqv.jpg",
            stats: { alerts: user.alerts, dealsViewed: user.dealsViewed },
          },
        });
      });
    }
  );
});

// Profile (GET) - Updated to Include Bookings
app.get("/api/users/profile", authMiddleware, (req, res) => {
  db.get(
    "SELECT id, name, email, avatar, alerts, dealsViewed FROM users WHERE id = ?",
    [req.userId],
    (err, user) => {
      if (err || !user) return res.status(500).json({ error: "Error fetching profile" });

      // Fetch history
      db.all(
        "SELECT h.id, h.flightId, f.airline, h.fromCity as departure, h.toCity as destination, h.price, h.viewed, f.date " +
        "FROM history h LEFT JOIN flights f ON h.flightId = f.id WHERE h.userId = ?",
        [req.userId],
        (err, historyRows) => {
          if (err) {
            console.error("Error fetching history:", err.message);
            return res.status(500).json({ error: "Error fetching history" });
          }

          // Fetch bookings with flight details
          db.all(
            "SELECT b.id, b.flightId, b.passenger, b.amount, b.timestamp, b.paymentMethod, " +
            "f.airline, f.departure, f.destination, f.date, f.departureTime, f.arrivalTime " +
            "FROM bookings b LEFT JOIN flights f ON b.flightId = f.id WHERE b.userId = ?",
            [req.userId],
            (err, bookingRows) => {
              if (err) {
                console.error("Error fetching bookings:", err.message);
                return res.status(500).json({ error: "Error fetching bookings" });
              }

              res.json({
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar || null,
                stats: { alerts: user.alerts, dealsViewed: user.dealsViewed },
                history: historyRows.map((row) => ({
                  id: row.id,
                  flightId: row.flightId,
                  airline: row.airline || "Unknown",
                  departure: row.departure,
                  destination: row.destination,
                  price: row.price,
                  date: row.date,
                  viewed: row.viewed,
                })),
                bookings: bookingRows.map((row) => ({
                  id: row.id,
                  flightId: row.flightId,
                  passenger: JSON.parse(row.passenger),
                  amount: row.amount,
                  timestamp: row.timestamp,
                  paymentMethod: row.paymentMethod,
                  flightDetails: {
                    airline: row.airline,
                    departure: row.departure,
                    destination: row.destination,
                    date: row.date,
                    departureTime: row.departureTime,
                    arrivalTime: row.arrivalTime,
                  },
                })),
              });
            }
          );
        }
      );
    }
  );
});

// Profile (PUT)
app.put("/api/users/profile", authMiddleware, (req, res) => {
  const { name, email, avatar } = req.body;
  const userId = req.userId;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  db.get("SELECT avatar FROM users WHERE id = ?", [userId], (err, row) => {
    if (err) return res.status(500).json({ error: "Internal server error" });

    const avatarToSave = avatar !== undefined && avatar !== null
      ? avatar
      : (row.avatar || "https://wallpapers.com/images/hd/cute-avatar-profile-picture-23yuqpb8wz1dqqqv.jpg");

    db.run(
      "UPDATE users SET name = ?, email = ?, avatar = ? WHERE id = ?",
      [name, email, avatarToSave, userId],
      function (err) {
        if (err) return res.status(500).json({ error: "Failed to update profile" });
        if (this.changes === 0) return res.status(404).json({ error: "User not found" });
        res.json({
          message: "Profile updated successfully",
          user: { id: userId, name, email, avatar: avatarToSave },
        });
      }
    );
  });
});

// Forgot Password (With Token Logging)
app.post("/api/forgot-password", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  db.get("SELECT id FROM users WHERE email = ?", [email], (err, user) => {
    if (err) return res.status(500).json({ error: "Internal server error" });
    if (!user) return res.status(404).json({ error: "Email not found" });

    const resetToken = jwt.sign({ email }, SECRET_KEY, { expiresIn: "15m" });
    const expires = Math.floor(Date.now() / 1000) + 15 * 60;

    // Log the reset token to the terminal
    console.log(`Password reset token for ${email}: ${resetToken}`);

    db.run(
      "INSERT OR REPLACE INTO password_resets (email, token, expires) VALUES (?, ?, ?)",
      [email, resetToken, expires],
      (err) => {
        if (err) return res.status(500).json({ error: "Internal server error" });
        res.json({ message: "Reset token generated. Check your email (simulated) and console for token." });
      }
    );
  });
});

// Reset Password
app.post("/api/reset-password", (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    return res.status(400).json({ error: "Token and new password are required" });
  }

  db.get("SELECT email, expires FROM password_resets WHERE token = ?", [token], (err, reset) => {
    if (err) return res.status(500).json({ error: "Internal server error" });
    if (!reset) return res.status(400).json({ error: "Invalid or expired token" });

    const now = Math.floor(Date.now() / 1000);
    if (reset.expires < now) return res.status(400).json({ error: "Token has expired" });

    bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
      if (err) return res.status(500).json({ error: "Internal server error" });

      db.run(
        "UPDATE users SET password = ? WHERE email = ?",
        [hashedPassword, reset.email],
        function (err) {
          if (err) return res.status(500).json({ error: "Failed to reset password" });
          if (this.changes === 0) return res.status(404).json({ error: "User not found" });

          db.run("DELETE FROM password_resets WHERE email = ?", [reset.email], (err) => {
            if (err) console.error("Error cleaning up reset token:", err.message);
          });

          res.json({ message: "Password reset successfully" });
        }
      );
    });
  });
});

// Alerts
app.get("/api/alerts", authMiddleware, (req, res) => {
  db.all("SELECT * FROM alerts WHERE userId = ?", [req.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: "Error fetching alerts" });
    res.json(rows.map((row) => ({
      id: row.id,
      departure: row.departure,
      destination: row.destination,
      price: row.price,
      date: row.date,
    })));
  });
});

app.post("/api/alerts", authMiddleware, (req, res) => {
  const { departure, destination, price, date } = req.body;
  if (!departure || !destination || !date) {
    return res.status(400).json({ error: "Departure, destination, and date are required" });
  }
  const alertPrice = price !== undefined ? price : null;
  db.run(
    "INSERT INTO alerts (userId, departure, destination, price, date) VALUES (?, ?, ?, ?, ?)",
    [req.userId, departure, destination, alertPrice, date],
    function (err) {
      if (err) return res.status(500).json({ error: "Error saving alert" });
      db.run("UPDATE users SET alerts = alerts + 1 WHERE id = ?", [req.userId], (err) => {
        if (err) console.error("Error updating alerts count:", err.message);
      });
      res.json({ id: this.lastID, departure, destination, price: alertPrice, date });
    }
  );
});

app.delete("/api/alerts/:id", authMiddleware, (req, res) => {
  const alertId = Number(req.params.id);
  db.run(
    "DELETE FROM alerts WHERE id = ? AND userId = ?",
    [alertId, req.userId],
    function (err) {
      if (err) return res.status(500).json({ error: "Database error: " + err.message });
      if (this.changes === 0) return res.status(404).json({ error: "Alert not found or unauthorized" });
      db.run("UPDATE users SET alerts = alerts - 1 WHERE id = ? AND alerts > 0", [req.userId], (err) => {
        if (err) console.error("Error updating alerts count:", err.message);
      });
      res.json({ message: "Alert deleted" });
    }
  );
});

// History
app.get("/api/history", authMiddleware, (req, res) => {
  db.all("SELECT * FROM history WHERE userId = ?", [req.userId], (err, rows) => {
    if (err) return res.status(500).json({ error: "Error fetching history" });
    res.json(rows.map((row) => ({
      id: row.id,
      from: row.fromCity,
      to: row.toCity,
      price: row.price,
      viewed: row.viewed,
    })));
  });
});

app.post("/api/history", authMiddleware, (req, res) => {
  const { from, to, price, viewed } = req.body;
  if (!from || !to || !price || !viewed) {
    return res.status(400).json({ error: "All fields are required" });
  }
  db.run(
    "INSERT INTO history (userId, fromCity, toCity, price, viewed) VALUES (?, ?, ?, ?, ?)",
    [req.userId, from, to, price, viewed],
    function (err) {
      if (err) return res.status(500).json({ error: "Error saving history" });
      res.json({ id: this.lastID, from, to, price, viewed });
    }
  );
});

app.delete("/api/history/:id", authMiddleware, (req, res) => {
  const historyId = Number(req.params.id);
  db.run(
    "DELETE FROM history WHERE id = ? AND userId = ?",
    [historyId, req.userId],
    function (err) {
      if (err) return res.status(500).json({ error: "Database error: " + err.message });
      if (this.changes === 0) return res.status(404).json({ error: "History entry not found or unauthorized" });
      res.json({ message: "History entry deleted" });
    }
  );
});

// Bookings
app.post("/api/bookings", authMiddleware, (req, res) => {
  const { flightId, userId, passenger, amount, paymentMethod } = req.body;

  if (!flightId || !userId || !passenger || !amount) {
    return res.status(400).json({ error: "Flight ID, user ID, passenger details, and amount are required" });
  }

  if (userId !== req.userId) {
    return res.status(403).json({ error: "Unauthorized: User ID does not match authenticated user" });
  }

  db.get("SELECT seatsAvailable, airline, departure, destination, date, departureTime, arrivalTime FROM flights WHERE id = ?", [flightId], (err, flight) => {
    if (err) {
      console.error("Database error fetching flight:", err.message);
      return res.status(500).json({ error: "Internal server error" });
    }
    if (!flight) return res.status(404).json({ error: "Flight not found" });
    if (flight.seatsAvailable <= 0) return res.status(400).json({ error: "No seats available" });

    const numPassengers = Array.isArray(passenger) ? passenger.length : 1;
    if (flight.seatsAvailable < numPassengers) {
      return res.status(400).json({ error: `Only ${flight.seatsAvailable} seats available` });
    }

    const bookingId = `booking-${Date.now()}`;
    const timestamp = new Date().toISOString();

    db.run(
      "INSERT INTO bookings (id, flightId, userId, passenger, amount, timestamp, paymentMethod) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [bookingId, flightId, userId, JSON.stringify(passenger), amount, timestamp, paymentMethod || "card"],
      (err) => {
        if (err) {
          console.error("Error inserting booking:", err.message);
          return res.status(500).json({ error: "Failed to create booking" });
        }

        db.run("UPDATE flights SET seatsAvailable = seatsAvailable - ? WHERE id = ?", [numPassengers, flightId], (err) => {
          if (err) console.error("Error updating seats:", err.message);
        });

        console.log(`Booking created: ${bookingId} for flight ${flightId} by user ${userId}`);

        res.status(201).json({
          id: bookingId,
          flightId,
          userId,
          passenger,
          amount,
          timestamp,
          paymentMethod: paymentMethod || "card",
          flightDetails: {
            airline: flight.airline,
            departure: flight.departure,
            destination: flight.destination,
            date: flight.date,
            departureTime: flight.departureTime,
            arrivalTime: flight.arrivalTime,
          },
        });
      }
    );
  });
});

// Admin Endpoints
app.get("/api/admin/flights", verifyAdmin, (req, res) => {
  db.all("SELECT * FROM flights", (err, rows) => {
    if (err) return res.status(500).json({ error: "Error fetching flights" });
    res.json(rows);
  });
});

app.post("/api/admin/flights", verifyAdmin, (req, res) => {
  const { airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable } = req.body;
  if (!airline || !departure || !destination || !date || !departureTime || !arrivalTime || !price) {
    return res.status(400).json({ error: "All flight details are required" });
  }
  const id = `manual-${Date.now()}`;
  db.run(
    "INSERT INTO flights (id, airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [id, airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable || 50],
    (err) => {
      if (err) return res.status(500).json({ error: "Failed to add flight" });
      res.status(201).json({ id, airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable: seatsAvailable || 50 });
    }
  );
});

app.put("/api/admin/flights/:id", verifyAdmin, (req, res) => {
  const { id } = req.params;
  const { airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable } = req.body;
  db.run(
    "UPDATE flights SET airline = ?, departure = ?, destination = ?, date = ?, departureTime = ?, arrivalTime = ?, price = ?, seatsAvailable = ? WHERE id = ?",
    [airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable, id],
    function (err) {
      if (err) return res.status(500).json({ error: "Failed to update flight" });
      if (this.changes === 0) return res.status(404).json({ error: "Flight not found" });
      res.json({ id, airline, departure, destination, date, departureTime, arrivalTime, price, seatsAvailable });
    }
  );
});

app.delete("/api/admin/flights/:id", verifyAdmin, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM flights WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ error: "Failed to delete flight" });
    if (this.changes === 0) return res.status(404).json({ error: "Flight not found" });
    res.json({ message: "Flight deleted" });
  });
});

app.get("/api/admin/users", verifyAdmin, (req, res) => {
  db.all("SELECT id, email FROM users", (err, rows) => {
    if (err) return res.status(500).json({ error: "Error fetching users" });
    res.json(rows);
  });
});

app.delete("/api/admin/users/:id", verifyAdmin, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ error: "Failed to delete user" });
    if (this.changes === 0) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted" });
  });
});

app.get("/api/admin/login-stats", verifyAdmin, (req, res) => {
  db.all("SELECT email, timestamp FROM login_stats", (err, rows) => {
    if (err) return res.status(500).json({ error: "Error fetching login stats" });
    res.json(rows);
  });
});

app.get("/api/admin/bookings", verifyAdmin, (req, res) => {
  db.all("SELECT * FROM bookings", (err, rows) => {
    if (err) return res.status(500).json({ error: "Error fetching bookings" });
    res.json(rows.map((row) => ({
      id: row.id,
      flightId: row.flightId,
      userId: row.userId,
      passenger: JSON.parse(row.passenger),
      amount: row.amount,
      timestamp: row.timestamp,
      paymentMethod: row.paymentMethod,
    })));
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
  db.close((err) => {
    if (err) console.error("Error closing database:", err.message);
    console.log("Database connection closed.");
    process.exit(0);
  });
});