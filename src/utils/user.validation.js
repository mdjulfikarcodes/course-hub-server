import mongoose from "mongoose";
import { USER_ROLES, USER_STATUSES } from "../models/user.model.js";
import { AppError } from "./AppError.js";

const USER_SORTS = ["newest", "oldest"];

function badRequest(message) {
  return new AppError(message, 400);
}

function parsePositiveInteger(value, label, defaultValue, max) {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  const number = Number(value);

  if (!Number.isInteger(number) || number < 1 || number > max) {
    throw badRequest(`${label} must be a whole number between 1 and ${max}.`);
  }

  return number;
}

function parseOptionalEnum(value, label, allowed) {
  if (value === undefined || value === null || value === "") {
    return "";
  }

  if (typeof value !== "string") {
    throw badRequest(`${label} must be one of: ${allowed.join(", ")}.`);
  }

  const normalized = value.toLowerCase().trim();

  if (!allowed.includes(normalized)) {
    throw badRequest(`${label} must be one of: ${allowed.join(", ")}.`);
  }

  return normalized;
}

export function assertValidUserId(id) {
  if (!mongoose.isObjectIdOrHexString(String(id))) {
    throw badRequest("Invalid user ID.");
  }
}

export function validateUserQuery(query) {
  const page = parsePositiveInteger(query.page, "Page", 1, 100000);
  const limit = parsePositiveInteger(query.limit, "Limit", 10, 100);
  const role = parseOptionalEnum(query.role, "Role", USER_ROLES);
  const status = parseOptionalEnum(query.status, "Status", USER_STATUSES);

  let search = "";

  if (query.search !== undefined && query.search !== null) {
    if (typeof query.search !== "string") {
      throw badRequest("Search must be a string.");
    }

    search = query.search.trim();

    if (search.length > 100) {
      throw badRequest("Search cannot be longer than 100 characters.");
    }
  }

  const rawSort =
    query.sort === undefined || query.sort === null || query.sort === ""
      ? "newest"
      : query.sort;

  if (typeof rawSort !== "string" || !USER_SORTS.includes(rawSort)) {
    throw badRequest(`Sort must be one of: ${USER_SORTS.join(", ")}.`);
  }

  return { page, limit, role, status, search, sort: rawSort };
}

export function validateRoleInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  if (typeof body.role !== "string") {
    throw badRequest(`Role must be one of: ${USER_ROLES.join(", ")}.`);
  }

  const role = body.role.toLowerCase().trim();

  if (!USER_ROLES.includes(role)) {
    throw badRequest(`Role must be one of: ${USER_ROLES.join(", ")}.`);
  }

  return role;
}

export function validateAccountStatusInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  if (typeof body.status !== "string") {
    throw badRequest(`Status must be one of: ${USER_STATUSES.join(", ")}.`);
  }

  const status = body.status.toLowerCase().trim();

  if (!USER_STATUSES.includes(status)) {
    throw badRequest(`Status must be one of: ${USER_STATUSES.join(", ")}.`);
  }

  return status;
}
