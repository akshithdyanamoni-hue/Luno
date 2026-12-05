import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";

import { allowedOrigins } from "./config/cors";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";

const app = express();

app.use(helmet());

app.use(express.json({ limit: "10kb" }));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Luno-Client",
      "X-CSRF-Protection",
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

// Parse incoming cookies.
app.use(cookieParser());

// Health check.
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Luno backend is running!",
    service: "Luno API",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes.
app.use("/api/auth", authRoutes);

// Player profile routes.
app.use("/api/users", userRoutes);

// Unknown routes.
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

export default app;
