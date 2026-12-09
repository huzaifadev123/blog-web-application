import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.routes.js";
import blogRoutes from "./routes/blog.routes.js";

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), ".env") });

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

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Origin not allowed"));
    }
  },
  credentials: true,
}));
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_req, res) => res.json({ success: true, status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes); 

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, _req, res, _next) => {
  console.error(error);

  if (error?.name === "ValidationError") {
    return res.status(400).json({ message: "Request validation failed" });
  }
  if (error?.code === 11000) {
    return res.status(409).json({ message: "Resource already exists" });
  }

  const status = error?.statusCode || (error.message === "Origin not allowed" ? 403 : 500);
  res.status(status).json({ message: status === 500 ? "Internal server error" : error.message });
});

mongoose.connect(mongoUri)
  .then(() => {
    console.log("MongoDB Connected Successfully");
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
