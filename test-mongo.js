require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGO_URI;

console.log("MONGO_URI =", uri);

mongoose.connect(uri)
  .then(() => {
    console.log("✅ MongoDB connected (test script)");
    mongoose.connection.close();
  })
  .catch(err => {
    console.error("❌ Connection error:", err.message);
  });
