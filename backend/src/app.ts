import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { config } from "./config/env";
import { errorHandler, notFound } from "./middleware/error";
import authRoutes from "./routes/auth.routes";
import contentRoutes from "./routes/content.routes";
import settingsRoutes from "./routes/settings.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      // ✅ Temporary fix: Direct array mein URLs add kar do
      origin: [
        "http://localhost:3000",
        "https://lumina-frontend-qppr.onrender.com", // ✅ Naya frontend URL
        ...(Array.isArray(config.corsOrigins) ? config.corsOrigins : [config.corsOrigins]).filter(Boolean)
      ],
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan(config.env === "production" ? "combined" : "dev"));

  app.use(
    "/api/auth",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 50,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/api/health", (_req, res) => {
    res.json({
      success: true,
      data: { status: "ok", service: "lumina-cms-api", env: config.env },
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/content", contentRoutes);
  app.use("/api/settings", settingsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
