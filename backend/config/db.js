
const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURI = mongodb+srv://quiz:quiz123@cluster0.5ievvcg.mongodb.net/quizify?retryWrites=true&w=majority

  if (!mongoURI) {
    throw new Error('MONGO_URI is missing from environment variables');
  }

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log(
      `MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`
    );

    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
