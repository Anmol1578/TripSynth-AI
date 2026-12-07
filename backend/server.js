require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const itineraryRoutes = require("./routes/itineraryRoutes");

const app = express();

// Connect to MongoDB with automatic retry (prevents cold-start exit 1 crashes)
connectDB();

// CORS configuration (supports comma-separated FRONTEND_URL and strips trailing slashes)
const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, "") : "");

const envOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  ...envOrigins,
];

app.use(
  cors({
    origin: function (origin, callback) {
      const normalized = normalizeOrigin(origin);
      if (!origin || allowedOrigins.includes(normalized)) {
        callback(null, true);
      } else {
        callback(new Error(`Blocked by CORS Policy: ${origin}`));
      }
    },
    credentials: true,
  }),
);

// Request parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/itinerary", itineraryRoutes);

// Health Check Routes (used by Render & keep-alive)
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Travel AI Itinerary API running smoothly.",
  });
});

app.get("/health", (req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  res.status(200).json({
    success: true,
    uptime: Math.floor(process.uptime()),
    database: dbStates[mongoose.connection.readyState] || "unknown",
  });
});

// Self-ping keep-alive for Render free tier
const LIVE_BACKEND_URL = process.env.BACKEND_URL;
if (LIVE_BACKEND_URL) {
  const THIRTEEN_MINUTES = 13 * 60 * 1000;
  setInterval(async () => {
    try {
      const response = await axios.get(LIVE_BACKEND_URL, { timeout: 10000 });
      console.log(`Keep-alive heartbeat: ${response.data?.message || "OK"}`);
    } catch (error) {
      console.warn("Keep-alive heartbeat warning:", error.message);
    }
  }, THIRTEEN_MINUTES);
}

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);
  const statusCode = err.message?.includes("CORS") ? 403 : 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || "An internal server error occurred.",
  });
});

// Process-level resilience handlers
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on 0.0.0.0:${PORT}`);
});
