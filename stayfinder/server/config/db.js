const mongoose = require('mongoose');

async function connectDB() {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error('MONGO_URI is missing in your .env file.');
  }

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(
      `MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`
    );
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.error(
      'Tip: Make sure your local MongoDB Community service is running.'
    );
    process.exit(1);
  }
}

module.exports = connectDB;
