import { defineConfig } from "drizzle-kit";
import { readFileSync } from "fs";
import "dotenv/config";

const ca = readFileSync("./ca.pem", "utf8");

export default defineConfig({
  schema: "./src/db/schema.js",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host:     process.env.DB_HOST,
    port:     parseInt(process.env.DB_PORT, 10),
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: true, ca },
  },
  verbose: true,
  strict: true,
});
