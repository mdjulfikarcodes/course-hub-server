import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { openapiSpec, swaggerUiOptions } from "./config/swagger.js";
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

// Trust a proxy only when the operator sets a positive hop count.
// The default (0) does not trust forwarding headers, so clients cannot
// spoof their IP address for rate limiting.
if (Number.isInteger(env.trustProxy) && env.trustProxy > 0) {
  app.set("trust proxy", env.trustProxy);
}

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

// Swagger UI uses inline scripts and styles, so relax CSP only for the docs page.
function docsContentSecurityPolicy(_req, res, next) {
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join("; "),
  );
  next();
}

// Swagger UI HTML uses relative ./asset paths. Replace them with absolute
// paths so the page works at both /api/docs and /api/docs/.
const swaggerHtml = swaggerUi
  .generateHTML(openapiSpec, swaggerUiOptions)
  .replaceAll('href="./', 'href="/api/docs/')
  .replaceAll('src="./', 'src="/api/docs/');

app.get("/api/docs.json", (_req, res) => {
  res.status(200).json(openapiSpec);
});

app.get(
  ["/api/docs", "/api/docs/"],
  docsContentSecurityPolicy,
  (_req, res) => {
    res.type("html").send(swaggerHtml);
  },
);

// Serves the Swagger UI CSS, JavaScript and init assets under /api/docs.
app.use("/api/docs", swaggerUi.serve);

app.use("/api", routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
