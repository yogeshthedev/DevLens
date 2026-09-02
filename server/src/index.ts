import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import collectionRoutes from "./routes/collection.routes.js";
import environmentRoutes from "./routes/environment.routes.js";
import historyRoutes from "./routes/history.routes.js";
import proxyRoutes from "./routes/proxy.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Health Check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    app: "DevLens Backend API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/environments", environmentRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/proxy", proxyRoutes);

// Error Handler
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(
    `[DevLens Server] 🚀 Server running on port ${PORT} (http://localhost:${PORT})`,
  );
  console.log(`[DevLens Server] 📡 CORS Proxy ready at /api/proxy`);
});
