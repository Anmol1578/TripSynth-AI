const mongoose = require("mongoose");

const MAX_RETRY_DELAY_MS = 30000;

const connectDB = async (attempt = 1) => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("❌ MONGO_URI is not set in environment variables.");
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    const delay = Math.min(5000 * attempt, MAX_RETRY_DELAY_MS);
    console.error(
      `MongoDB Connection Error (attempt ${attempt}): ${error.message}. Retrying in ${delay / 1000}s...`,
    );
    setTimeout(() => connectDB(attempt + 1), delay);
    return false;
  }
};

module.exports = connectDB;
