export const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:8081")
  .split(",")
  .map((origin) => origin.trim());
