import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/devlens";

async function cleanDatabase() {
  try {
    console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB successfully.");

    const collections = await mongoose.connection.db?.collections();
    if (collections && collections.length > 0) {
      for (const collection of collections) {
        await collection.drop();
        console.log(`Dropped collection: ${collection.collectionName}`);
      }
    }

    console.log("Database cleared completely: 0 accounts, 0 collections, 0 environments, 0 history entries.");
  } catch (error) {
    console.error("Error clearing database:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

cleanDatabase();
