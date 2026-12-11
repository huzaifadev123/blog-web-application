import "./config/loadEnv.js";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import blogRoutes from "./routes/blog.routes.js";
import { ApiError } from "./utils/ApiError.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();
const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET;

if (!mongoUri) {
  console.error("MONGO_URI is required");
  process.exit(1);
}

if (!jwtSecret) {
  console.error("JWT_SECRET is required");
  process.exit(1);
}

const allowedOrigins = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowAllOrigins = allowedOrigins.includes("*");

const corsOptions = {
  origin(origin, callback) {
    // With credentials enabled, the response must echo a real origin rather
    // than return `*`. The cors package does that when this callback returns
    // true, so wildcard mode remains convenient for local development.
    if (!origin || allowAllOrigins || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Origin not allowed"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "3mb" }));

app.get("/health", (_req, res) =>
  res.json(new ApiResponse(200, { status: "ok" })),
);
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

app.use((req, res) => {
  const error = new ApiError(404, "Route not found");
  res
    .status(404)
    .json({ success: false, message: error.message, data: null, errors: [] });
});

app.use(errorHandler);

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("MongoDB Connected Successfully");
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
