import { createRemoteJWKSet, jwtVerify } from "jose";
import mongoose from "mongoose";
import { ObjectId } from "mongodb";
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

// Read the role from the database only when the token has no usable role.
async function findRoleInDatabase(userId) {
  if (!mongoose.connection.db) {
    return null;
  }

  const users = mongoose.connection.db.collection("user");
  const filters = [{ _id: userId }];

  if (ObjectId.isValid(userId)) {
    filters.push({ _id: new ObjectId(userId) });
  }

  for (const filter of filters) {
    const user = await users.findOne(filter);

    if (user && isUserRole(user.role)) {
      return user.role;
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

    // The role comes from the signed token. If it is missing or unknown,
    // read the role from the database. Never use a role sent by the client.
    const role = isUserRole(payload.role)
      ? payload.role
      : await findRoleInDatabase(payload.sub);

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
