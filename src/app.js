import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFound.js";
import {
  authLimiter,
  generalLimiter,
  writeLimiter,
} from "./middleware/rateLimit.js";
import routes from "./routes/index.js";
import { AppError } from "./utils/AppError.js";

const app = express();

const allowedOrigins = env.corsOrigin
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new AppError("Origin is not allowed by CORS.", 403));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
    maxAge: 600,
  }),
);

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

app.use("/api", generalLimiter);
app.use("/api", writeLimiter);
app.use("/api/auth", authLimiter);

app.use("/api", routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
