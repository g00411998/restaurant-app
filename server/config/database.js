const mongoose = require('mongoose');

async function connectToDatabase(connectionString) {
  if (!connectionString) {
    throw new Error('MONGODB_URI is missing. Copy server/.env.example to server/.env and paste in your Atlas connection string.');
  }

  await mongoose.connect(connectionString);
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
}

module.exports = connectToDatabase;
