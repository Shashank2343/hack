const mongoose = require('mongoose');

async function connectDB(mongoUri) {
  if (!mongoUri) {
    console.warn('MONGO_URI not provided — running in file-DB fallback mode');
    return;
  }
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected to MongoDB');
}

module.exports = { connectDB, mongoose };