import mongoose from "mongoose";
import { COURSE_LEVELS, COURSE_STATUSES } from "../models/course.model.js";
import { AppError } from "./AppError.js";

export const COURSE_SORT_OPTIONS = [
  "newest",
  "oldest",
  "price_asc",
  "price_desc",
  "rating",
];

function badRequest(message) {
  return new AppError(message, 400);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function parseString(value, label, options = {}) {
  const {
    required = false,
    min = 0,
    max = 255,
    defaultValue = "",
  } = options;

  if (value === undefined || value === null) {
    if (required) {
      throw badRequest(`${label} is required.`);
    }

    return defaultValue;
  }

  if (typeof value !== "string") {
    throw badRequest(`${label} must be text.`);
  }

  const text = value.trim();

  if (required && text.length === 0) {
    throw badRequest(`${label} is required.`);
  }

  if (text.length > 0 && text.length < min) {
    throw badRequest(`${label} must be at least ${min} characters.`);
  }

  if (text.length > max) {
    throw badRequest(`${label} cannot be longer than ${max} characters.`);
  }

  return text;
}

function parseEnum(value, label, allowedValues, defaultValue) {
  const text =
    value === undefined || value === null || value === ""
      ? defaultValue
      : String(value).toLowerCase().trim();

  if (!allowedValues.includes(text)) {
    throw badRequest(`${label} must be one of: ${allowedValues.join(", ")}.`);
  }

  return text;
}

function parsePrice(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw badRequest("Price must be a number.");
  }

  if (value < 0) {
    throw badRequest("Price cannot be negative.");
  }

  if (value > 1000000) {
    throw badRequest("Price is too large.");
  }

  return Math.round(value * 100) / 100;
}

function parseThumbnail(value) {
  const thumbnail = parseString(value, "Thumbnail", { max: 2048 });

  if (!thumbnail) {
    return "";
  }

  let url;

  try {
    url = new URL(thumbnail);
  } catch {
    throw badRequest("Thumbnail must be a valid http or https URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw badRequest("Thumbnail must be a valid http or https URL.");
  }

  return thumbnail;
}

function parseStringArray(value, label) {
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw badRequest(`${label} must be an array of text items.`);
  }

  if (value.length > 50) {
    throw badRequest(`${label} cannot contain more than 50 items.`);
  }

  return value.map((item) => {
    if (typeof item !== "string") {
      throw badRequest(`${label} must contain only text items.`);
    }

    const text = item.trim();

    if (!text) {
      throw badRequest(`${label} cannot contain empty items.`);
    }

    if (text.length > 300) {
      throw badRequest(`${label} items cannot be longer than 300 characters.`);
    }

    return text;
  });
}

export function slugify(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

export function parseSlug(value) {
  const slug = parseString(value, "Slug", { required: true, max: 140 }).toLowerCase();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw badRequest(
      "Slug can contain only lowercase letters, numbers and single hyphens.",
    );
  }

  return slug;
}

export function assertValidObjectId(id) {
  if (!mongoose.isObjectIdOrHexString(String(id))) {
    throw badRequest("Invalid course ID.");
  }
}

export function validateCreateCourseInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  const title = parseString(body.title, "Title", {
    required: true,
    min: 3,
    max: 120,
  });

  const slug =
    body.slug === undefined || body.slug === null || body.slug === ""
      ? ""
      : parseSlug(body.slug);

  return {
    title,
    slug,
    shortDescription: parseString(body.shortDescription, "Short description", {
      required: true,
      min: 10,
      max: 240,
    }),
    description: parseString(body.description, "Description", {
      required: true,
      min: 20,
      max: 5000,
    }),
    thumbnail: parseThumbnail(body.thumbnail),
    category: parseString(body.category, "Category", {
      required: true,
      min: 2,
      max: 60,
    }),
    level: parseEnum(body.level, "Level", COURSE_LEVELS, "beginner"),
    price: body.price === undefined ? 0 : parsePrice(body.price),
    duration: parseString(body.duration, "Duration", { max: 100 }),
    language:
      parseString(body.language, "Language", { max: 50 }) || "English",
    requirements: parseStringArray(body.requirements, "Requirements"),
    learningOutcomes: parseStringArray(
      body.learningOutcomes,
      "Learning outcomes",
    ),
    status: parseEnum(body.status, "Status", COURSE_STATUSES, "draft"),
  };
}

export function validateUpdateCourseInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object.");
  }

  const data = {};

  if (hasOwn(body, "title")) {
    data.title = parseString(body.title, "Title", {
      required: true,
      min: 3,
      max: 120,
    });
  }

  if (hasOwn(body, "slug")) {
    data.slug = parseSlug(body.slug);
  }

  if (hasOwn(body, "shortDescription")) {
    data.shortDescription = parseString(body.shortDescription, "Short description", {
      required: true,
      min: 10,
      max: 240,
    });
  }

  if (hasOwn(body, "description")) {
    data.description = parseString(body.description, "Description", {
      required: true,
      min: 20,
      max: 5000,
    });
  }

  if (hasOwn(body, "thumbnail")) {
    data.thumbnail = parseThumbnail(body.thumbnail);
  }

  if (hasOwn(body, "category")) {
    data.category = parseString(body.category, "Category", {
      required: true,
      min: 2,
      max: 60,
    });
  }

  if (hasOwn(body, "level")) {
    data.level = parseEnum(body.level, "Level", COURSE_LEVELS, "beginner");
  }

  if (hasOwn(body, "price")) {
    data.price = parsePrice(body.price);
  }

  if (hasOwn(body, "duration")) {
    data.duration = parseString(body.duration, "Duration", { max: 100 });
  }

  if (hasOwn(body, "language")) {
    data.language =
      parseString(body.language, "Language", { max: 50 }) || "English";
  }

  if (hasOwn(body, "requirements")) {
    data.requirements = parseStringArray(body.requirements, "Requirements");
  }

  if (hasOwn(body, "learningOutcomes")) {
    data.learningOutcomes = parseStringArray(
      body.learningOutcomes,
      "Learning outcomes",
    );
  }

  if (hasOwn(body, "status")) {
    data.status = parseEnum(body.status, "Status", COURSE_STATUSES, "draft");
  }

  if (Object.keys(data).length === 0) {
    throw badRequest("Provide at least one field to update.");
  }

  return data;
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

function parseQueryPrice(value, label) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw badRequest(`${label} must be a number.`);
  }

  if (number < 0) {
    throw badRequest(`${label} cannot be negative.`);
  }

  return number;
}

export function validateCourseQuery(query, userRole) {
  const page = parsePositiveInteger(query.page, "Page", 1, 100000);
  const limit = parsePositiveInteger(query.limit, "Limit", 12, 100);
  const search = parseString(query.search, "Search", { max: 100 });
  const category = parseString(query.category, "Category", { max: 60 });
  const level =
    query.level === undefined || query.level === ""
      ? ""
      : parseEnum(query.level, "Level", COURSE_LEVELS, "beginner");
  const status =
    query.status === undefined || query.status === ""
      ? ""
      : parseEnum(query.status, "Status", COURSE_STATUSES, "draft");

  const rawSort =
    query.sort === undefined || query.sort === ""
      ? "newest"
      : String(query.sort).toLowerCase().trim();

  if (!COURSE_SORT_OPTIONS.includes(rawSort)) {
    throw badRequest(
      `Sort must be one of: ${COURSE_SORT_OPTIONS.join(", ")}.`,
    );
  }

  const minPrice = parseQueryPrice(query.minPrice, "Minimum price");
  const maxPrice = parseQueryPrice(query.maxPrice, "Maximum price");

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    throw badRequest("Minimum price cannot be higher than maximum price.");
  }

  if (status && status !== "published" && userRole !== "admin" && userRole !== "instructor") {
    throw new AppError("You can only view published courses.", 403);
  }

  return {
    page,
    limit,
    search,
    category,
    level,
    status,
    sort: rawSort,
    minPrice,
    maxPrice,
  };
}
