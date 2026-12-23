import mongoose from "mongoose";
import { ENROLLMENT_STATUSES } from "../models/enrollment.model.js";
import { AppError } from "./AppError.js";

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

export function assertValidEnrollmentId(id) {
  if (!mongoose.isObjectIdOrHexString(String(id))) {
    throw badRequest("Invalid enrollment ID.");
  }
}

export function assertValidCourseId(id) {
  if (!mongoose.isObjectIdOrHexString(String(id))) {
    throw badRequest("Invalid course ID.");
  }
}

export function validateCreateEnrollmentInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  const { courseId } = body;

  if (
    typeof courseId !== "string" ||
    !mongoose.isObjectIdOrHexString(courseId)
  ) {
    throw badRequest("A valid courseId is required.");
  }

  return { courseId };
}

export function validateStatusInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  if (typeof body.status !== "string") {
    throw badRequest(
      `Status must be one of: ${ENROLLMENT_STATUSES.join(", ")}.`,
    );
  }

  const status = body.status.toLowerCase().trim();

  if (!ENROLLMENT_STATUSES.includes(status)) {
    throw badRequest(
      `Status must be one of: ${ENROLLMENT_STATUSES.join(", ")}.`,
    );
  }

  return status;
}

export function validateEnrollmentQuery(query, options = {}) {
  const { allowCourseId = false } = options;
  const page = parsePositiveInteger(query.page, "Page", 1, 100000);
  const limit = parsePositiveInteger(query.limit, "Limit", 12, 100);

  let status = "";

  if (query.status !== undefined && query.status !== "") {
    if (typeof query.status !== "string") {
      throw badRequest(
        `Status must be one of: ${ENROLLMENT_STATUSES.join(", ")}.`,
      );
    }

    status = query.status.toLowerCase().trim();

    if (!ENROLLMENT_STATUSES.includes(status)) {
      throw badRequest(
        `Status must be one of: ${ENROLLMENT_STATUSES.join(", ")}.`,
      );
    }
  }

  let courseId = null;

  if (allowCourseId && query.courseId !== undefined && query.courseId !== "") {
    assertValidCourseId(query.courseId);
    courseId = String(query.courseId);
  }

  return { page, limit, status, courseId };
}
