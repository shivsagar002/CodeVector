/**
 * Product Catalog — Fastify API Server
 *
 * This file is responsible only for app bootstrap and route registration.
 */

import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { registerProductRoutes } from "./routes/productsRoutes.js";

const app = Fastify({
  logger: {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    },
  },
});

await app.register(cors, {
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  methods: ["GET", "HEAD", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
});

registerProductRoutes(app);

app.setErrorHandler((error, _request, reply) => {
  const statusCode = error.statusCode ?? 500;
  if (statusCode === 400) {
    return reply.code(400).send({ error: "Validation failed", details: error.message });
  }
  app.log.error(error);
  return reply.code(statusCode).send({ error: "Internal Server Error" });
});

const PORT = parseInt(process.env.PORT ?? "3000", 10);
const HOST = process.env.HOST ?? "0.0.0.0";

try {
  await app.listen({ port: PORT, host: HOST });
  console.log(`\n🚀  API running at  http://localhost:${PORT}`);
  console.log(`🌐  CORS origin:    ${process.env.CORS_ORIGIN || "http://localhost:5173"}\n`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
