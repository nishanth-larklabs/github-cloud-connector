import express, { Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import githubRoutes from "./routes/github.routes";
import { errorHandler } from "./middlewares/error.middleware";
import { apiRateLimiter } from "./middlewares/rate-limit.middleware";
import { sendSuccess, sendError } from "./utils/api-response";

const app = express();

// ── Security ──
app.use(helmet());
app.use(cors());

// ── Rate Limiting ──
app.use(apiRateLimiter);

app.use(express.json());

app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === "/health",
    },
  })
);

app.get("/health", (_req: Request, res: Response) => {
  sendSuccess(res, 200, "GitHub Connector API is operational", {
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ──
app.use("/api/github", githubRoutes);

app.use((_req: Request, res: Response) => {
  sendError(res, 404, "Route not found.");
});

app.use(errorHandler);

app.listen(env.PORT, () => {
  logger.info(`🚀 Server is running on http://localhost:${env.PORT}`);
  logger.info(`🛡️  Environment validated successfully`);
});

