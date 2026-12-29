// Usage: node makeAdmin.js <email>
// Promotes an existing user to role "admin" using the backend's own DB connection.
import "dotenv/config";
import mongoose from "mongoose";
import userModel from "./models/userModel.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node makeAdmin.js <email>");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URL);
  const result = await userModel.updateOne({ email: email.toLowerCase() }, { $set: { role: "admin" } });
  if (result.matchedCount === 0) {
    console.log(`No user found with email: ${email}`);
  } else {
    const user = await userModel.findOne({ email: email.toLowerCase() }).select("name email role");
    console.log("Updated:", JSON.stringify(user, null, 2));
  }
} catch (err) {
  console.error("Error:", err.message);
} finally {
  await mongoose.disconnect();
}
