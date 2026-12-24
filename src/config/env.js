import dotenv from "dotenv";

dotenv.config({ quiet: true });

const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";

function parseTrustProxyHops(value) {
  if (value === undefined || value === null) {
    return 0;
  }

  const text = String(value).trim().toLowerCase();

  if (text === "" || text === "0" || text === "false") {
    return 0;
  }

  if (!/^\d+$/.test(text)) {
    return null;
  }

  return Number(text);
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  mongodbUri: process.env.MONGODB_URI ?? "",
  corsOrigin: process.env.CORS_ORIGIN ?? clientUrl,
  clientUrl,
  betterAuthIssuer: process.env.BETTER_AUTH_ISSUER ?? clientUrl,
  betterAuthAudience: process.env.BETTER_AUTH_AUDIENCE ?? clientUrl,
  betterAuthJwksUrl:
    process.env.BETTER_AUTH_JWKS_URL ?? `${clientUrl}/api/auth/jwks`,
  // Base URL used in the OpenAPI server list. Relative to the current host by default.
  apiBaseUrl: process.env.API_BASE_URL?.trim() || "/api",
  // Number of trusted proxy hops. 0 means trust proxy is off.
  // null means the configured value is invalid.
  trustProxy: parseTrustProxyHops(process.env.TRUST_PROXY),
};

// Check configuration before the server starts. Never print values,
// only the names of missing variables.
export function validateEnv() {
  const missing = [];
  const invalid = [];

  if (!Number.isInteger(env.port) || env.port < 1 || env.port > 65535) {
    invalid.push("PORT must be a whole number between 1 and 65535");
  }

  if (env.trustProxy === null) {
    invalid.push(
      "TRUST_PROXY must be a non-negative whole number of trusted proxy hops",
    );
  }

  if (!env.mongodbUri || !env.mongodbUri.trim()) {
    missing.push("MONGODB_URI");
  }

  if (
    env.nodeEnv === "production" &&
    (!process.env.CLIENT_URL || !process.env.CLIENT_URL.trim())
  ) {
    missing.push("CLIENT_URL");
  }

  if (missing.length > 0 || invalid.length > 0) {
    const parts = [];

    if (missing.length > 0) {
      parts.push(`Missing required environment variables: ${missing.join(", ")}`);
    }

    if (invalid.length > 0) {
      parts.push(`Invalid environment configuration: ${invalid.join("; ")}`);
    }

    throw new Error(parts.join(" "));
  }
}
