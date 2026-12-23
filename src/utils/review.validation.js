import mongoose from "mongoose";
import { AppError } from "./AppError.js";

export const REVIEW_SORT_OPTIONS = [
  "newest",
  "oldest",
  "highest_rating",
  "lowest_rating",
];

function badRequest(message) {
  return new AppError(message, 400);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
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

export function assertValidReviewId(id) {
  if (!mongoose.isObjectIdOrHexString(String(id))) {
    throw badRequest("Invalid review ID.");
  }
}

export function assertValidCourseId(id) {
  if (!mongoose.isObjectIdOrHexString(String(id))) {
    throw badRequest("Invalid course ID.");
  }
}

function parseRating(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw badRequest("Rating must be a number between 1 and 5.");
  }

  if (value < 1 || value > 5) {
    throw badRequest("Rating must be between 1 and 5.");
  }

  return value;
}

function parseComment(value) {
  if (typeof value !== "string") {
    throw badRequest("Comment must be text.");
  }

  const comment = value.trim();

  if (comment.length < 5) {
    throw badRequest("Comment must be at least 5 characters.");
  }

  if (comment.length > 1000) {
    throw badRequest("Comment cannot be longer than 1000 characters.");
  }

  return comment;
}

export function validateCreateReviewInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  if (
    typeof body.courseId !== "string" ||
    !mongoose.isObjectIdOrHexString(body.courseId)
  ) {
    throw badRequest("A valid courseId is required.");
  }

  return {
    courseId: body.courseId,
    rating: parseRating(body.rating),
    comment: parseComment(body.comment),
  };
}

export function validateUpdateReviewInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  const data = {};

  if (hasOwn(body, "rating")) {
    data.rating = parseRating(body.rating);
  }

  if (hasOwn(body, "comment")) {
    data.comment = parseComment(body.comment);
  }

  if (Object.keys(data).length === 0) {
    throw badRequest("Provide at least one field to update.");
  }

  return data;
}

export function validateReviewQuery(query) {
  const page = parsePositiveInteger(query.page, "Page", 1, 100000);
  const limit = parsePositiveInteger(query.limit, "Limit", 12, 100);
  const rawSort =
    query.sort === undefined || query.sort === ""
      ? "newest"
      : String(query.sort).toLowerCase().trim();

  if (!REVIEW_SORT_OPTIONS.includes(rawSort)) {
    throw badRequest(
      `Sort must be one of: ${REVIEW_SORT_OPTIONS.join(", ")}.`,
    );
  }

  return { page, limit, sort: rawSort };
}
