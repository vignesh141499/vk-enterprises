const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const rawOrigins = (process.env.CORS_ORIGIN || "").trim();
const ALLOWED_ORIGINS = rawOrigins
  ? rawOrigins.split(",").map((origin) => origin.trim()).filter(Boolean)
  : ["*"];

module.exports = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  ALLOWED_ORIGINS,
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || "",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "",
  ADMIN_SECRET: process.env.ADMIN_SECRET || "",
  DATA_FILE_PATH:
    process.env.DATA_FILE_PATH || path.join(__dirname, "..", "data", "db.json"),
};
