import "dotenv/config";
import mongoose from "mongoose";
import User from "../src/models/user.model.js";

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: "weDecor" });
    console.log("✅ Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log(`⚠️  Admin already exists: ${existingAdmin.email}`);
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      name: "weDecor Admin",
      email: "admin@wedecor.com",
      password: "admin@123",
      role: "admin",
    });

    console.log("\n🌸 Admin user created successfully!");
    console.log(`   ├─ Name:  ${admin.name}`);
    console.log(`   ├─ Email: ${admin.email}`);
    console.log(`   ├─ Pass:  admin@123`);
    console.log(`   └─ Role:  ${admin.role}`);
    console.log("\n⚠️  IMPORTANT: Change this password after first login!\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error.message);
    process.exit(1);
  }
};

seedAdmin();
