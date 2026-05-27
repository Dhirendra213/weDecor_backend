import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import connectCloudinary from "./src/config/cloudinary.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Configure Cloudinary
    connectCloudinary();

    // Start Express server
    app.listen(PORT, () => {
      console.log(`\n🌸 weDecore API Server`);
      console.log(`   ├─ Port: ${PORT}`);
      console.log(`   ├─ Mode: ${process.env.NODE_ENV || "development"}`);
      console.log(`   └─ URL:  http://localhost:${PORT}\n`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err.message);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err.message);
  process.exit(1);
});

startServer();
