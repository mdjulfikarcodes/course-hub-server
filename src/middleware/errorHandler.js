import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export function errorHandler(err, _req, res, _next) {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error(err);
  }

  const message =
    isServerError && env.nodeEnv === "production"
      ? "Internal server error"
      : err instanceof Error
        ? err.message
        : "Internal server error";

  res.status(statusCode).json({
    status: "error",
    message,
  });
}
