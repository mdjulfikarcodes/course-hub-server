import { rateLimit } from "express-rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

function rateLimitHandler(_req, res) {
  res.status(429).json({
    status: "error",
    message: "Too many requests. Please try again later.",
  });
}

const commonOptions = {
  windowMs: WINDOW_MS,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: rateLimitHandler,
};

// Broad limit for all API routes.
export const generalLimiter = rateLimit({
  ...commonOptions,
  limit: 1000,
});

// Limit state-changing requests (POST, PUT, PATCH, DELETE).
export const writeLimiter = rateLimit({
  ...commonOptions,
  limit: 200,
  skip: (req) => !["POST", "PUT", "PATCH", "DELETE"].includes(req.method),
});

// Stricter limit for authentication-sensitive routes handled by this server.
export const authLimiter = rateLimit({
  ...commonOptions,
  limit: 100,
});
