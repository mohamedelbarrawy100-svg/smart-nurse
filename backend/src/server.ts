import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config";
import { prisma } from "./db";
import { apiRouter } from "./routes";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS ? env.CORS_ORIGINS.split(",").map(s => s.trim()) : false }));
app.use(express.json({ limit: "256kb" }));
app.use("/api/v1/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }));
app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: "ok", service: "smart-nurse-api" });
});
app.use("/api/v1", apiRouter);
app.use((_req, res) => res.status(404).json({ error: "NOT_FOUND" }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API error", err instanceof Error ? err.message : "unknown");
  if (res.headersSent) return;
  res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
});
const server = app.listen(env.PORT, () => console.log(`Smart Nurse API listening on ${env.PORT}`));
const shutdown = async () => { server.close(); await prisma.$disconnect(); process.exit(0); };
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
