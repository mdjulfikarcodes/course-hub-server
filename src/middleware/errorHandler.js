import mongoose from "mongoose";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

function sanitizeForLog(value) {
  return String(value)
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer <redacted>")
    .replace(/mongodb(\+srv)?:\/\/[^\s"'`]+/gi, "mongodb://<redacted>")
    .replace(/\/\/[^@\s/]+@/g, "//***@")
    .replace(
      /\b(password|passwd|pwd|secret|token|api[_-]?key|authorization)\b\s*[:=]\s*[^\s,;"'`]+/gi,
      "$1=<redacted>",
    );
}

function normalizeError(err) {
  if (err instanceof AppError) {
    return { statusCode: err.statusCode, message: err.message };
  }

  if (err?.type === "entity.parse.failed") {
    return { statusCode: 400, message: "Invalid JSON body." };
  }

  if (err?.type === "entity.too.large") {
    return { statusCode: 413, message: "Request body is too large." };
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const first = Object.values(err.errors)[0];
    return {
      statusCode: 400,
      message: first?.message ?? "Validation failed.",
    };
  }

  if (err instanceof mongoose.Error.CastError) {
    return { statusCode: 400, message: "Invalid ID." };
  }

  if (err?.code === 11000) {
    return {
      statusCode: 409,
      message: "A record with these values already exists.",
    };
  }

  const status = Number(err?.statusCode ?? err?.status);

  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return {
      statusCode: status,
      message:
        typeof err?.message === "string" && err.message
          ? err.message
          : "Request could not be completed.",
    };
  }

  return { statusCode: 500, message: "Internal server error" };
}

export function errorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);
  const isServerError = normalized.statusCode >= 500;

  if (isServerError) {
    const raw =
      err instanceof Error ? err.stack ?? err.message : String(err ?? "Unknown error");
    console.error(`[error] ${sanitizeForLog(raw)}`);
  }

  let message = normalized.message;

  if (isServerError && env.nodeEnv === "production") {
    message = "Internal server error";
  } else if (
    isServerError &&
    env.nodeEnv !== "production" &&
    err instanceof Error &&
    err.message
  ) {
    message = err.message;
  }

  res.status(normalized.statusCode).json({
    status: "error",
    message,
  });
}
