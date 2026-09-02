import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/devlens";

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[DevLens Server] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[DevLens Server] MongoDB Connection Error:`, error);
    console.info(
      `[DevLens Server] Make sure MongoDB is running locally at "${uri}" or update MONGODB_URI in server/.env`,
    );
  }
}
