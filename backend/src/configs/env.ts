// Comma-separated list so dev, preview, and production origins can coexist.
const corsOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

export const env = {
  corsOrigins,
};