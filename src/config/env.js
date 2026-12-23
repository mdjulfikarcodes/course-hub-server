import dotenv from "dotenv";

dotenv.config();

const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";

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
};
