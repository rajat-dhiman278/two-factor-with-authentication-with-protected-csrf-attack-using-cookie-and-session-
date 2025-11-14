import mongoose from "mongoose";

async function connectDB() {
  try {
    const options = {
      dbName: "authentication",
      user: process.env.MONGO_USER,
      pass: process.env.MONGO_PASS,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };
    await mongoose.connect(process.env.MONGO_URI, options);
    console.log("✅ Securely connected to MongoDB");
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
}

export default connectDB;
