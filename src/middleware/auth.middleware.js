import { createRemoteJWKSet, jwtVerify } from "jose";
import mongoose from "mongoose";
import { env } from "../config/env.js";

export const USER_ROLES = ["student", "instructor", "admin"];

// jose caches the public keys. It fetches them again when it sees a new key id,
// so key rotation works without a server restart.
const jwks = createRemoteJWKSet(new URL(env.betterAuthJwksUrl), {
  cacheMaxAge: 10 * 60 * 1000,
  cooldownDuration: 30 * 1000,
});

function isUserRole(value) {
  return typeof value === "string" && USER_ROLES.includes(value);
}

function getBearerToken(req) {
  const header = req.headers.authorization;

  if (typeof header !== "string") {
    return null;
  }

  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

// Read the current role and account status from the database.
// The status is server-owned, so a suspended account is blocked even
// when its token is still valid.
async function findUserAuthState(userId) {
  if (!mongoose.connection.db) {
    return null;
  }

  const users = mongoose.connection.db.collection("user");
  const filters = [{ _id: userId }];

  if (mongoose.isObjectIdOrHexString(userId)) {
    filters.push({ _id: new mongoose.Types.ObjectId(userId) });
  }

  for (const filter of filters) {
    const user = await users.findOne(filter, {
      projection: { role: 1, status: 1 },
    });

    if (user) {
      return {
        role: isUserRole(user.role) ? user.role : null,
        status: user.status === "suspended" ? "suspended" : "active",
      };
    }
  }

  return null;
}

export async function verifyToken(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Missing access token.",
    });
  }

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: env.betterAuthIssuer,
      audience: env.betterAuthAudience,
      algorithms: ["EdDSA"],
      clockTolerance: 5,
    });

    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      return res.status(401).json({
        status: "error",
        message: "Invalid or expired token.",
      });
    }

    const authState = await findUserAuthState(payload.sub);

    // A token for a deleted or unknown account must not grant access.
    if (!authState) {
      return res.status(401).json({
        status: "error",
        message: "Account not found.",
      });
    }

    if (authState.status === "suspended") {
      return res.status(403).json({
        status: "error",
        message: "Your account is suspended.",
      });
    }

    // Prefer the current database role so role changes apply at once.
    // Fall back to the signed token role when the database has no role.
    // Never use a role sent by the client.
    const role =
      authState.role ?? (isUserRole(payload.role) ? payload.role : null);

    if (!role) {
      return res.status(403).json({
        status: "error",
        message: "No valid role is assigned to this user.",
      });
    }

    req.user = {
      id: payload.sub,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : "",
      role,
    };

    return next();
  } catch (error) {
    const isExpired = error?.code === "ERR_JWT_EXPIRED";

    return res.status(401).json({
      status: "error",
      message: isExpired ? "Access token has expired." : "Invalid or expired token.",
    });
  }
}

// Public routes can still show private data when a valid token is present.
export function optionalAuth(req, res, next) {
  if (!getBearerToken(req)) {
    return next();
  }

  return verifyToken(req, res, next);
}

export function authorizeRoles(...allowedRoles) {
  const roles = allowedRoles.filter(isUserRole);

  return function checkRole(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Missing access token.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "You do not have permission to access this resource.",
      });
    }

    return next();
  };
}
