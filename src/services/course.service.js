import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Review } from "../models/review.model.js";
import { AppError } from "../utils/AppError.js";
import {
  assertValidObjectId,
  slugify,
  validateCourseQuery,
} from "../utils/course.validation.js";
import {
  sessionOptions,
  withTransaction,
} from "../utils/transaction.js";

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  rating: { rating: -1, createdAt: -1 },
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isOwner(course, user) {
  return course.instructor.toString() === user.id;
}

function canManageCourse(course, user) {
  if (!user) {
    return false;
  }

  if (user.role === "admin") {
    return true;
  }

  return user.role === "instructor" && isOwner(course, user);
}

function isDuplicateKeyError(error) {
  return Boolean(error) && error.code === 11000;
}

function duplicateSlugError() {
  return new AppError("A course with this slug already exists.", 409);
}

async function ensureSlugIsFree(slug, excludeId) {
  const filter = { slug };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  if (await Course.exists(filter)) {
    throw duplicateSlugError();
  }
}

async function buildUniqueSlug(title) {
  const base = slugify(title);

  if (!base) {
    throw new AppError(
      "Could not create a slug from the title. Please provide a slug.",
      400,
    );
  }

  let slug = base;
  let counter = 1;

  while (await Course.exists({ slug })) {
    counter += 1;
    slug = `${base}-${counter}`;

    if (counter > 50) {
      throw new AppError("Could not create a unique slug. Please provide one.", 409);
    }
  }

  return slug;
}

async function findCourse(courseId) {
  assertValidObjectId(courseId);

  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found.", 404);
  }

  return course;
}

export async function createCourse(input, user) {
  const { slug: requestedSlug, ...data } = input;
  let slug = requestedSlug;

  if (slug) {
    await ensureSlugIsFree(slug);
  } else {
    slug = await buildUniqueSlug(data.title);
  }

  try {
    return await Course.create({
      ...data,
      slug,
      // Always use the signed-in user. Never accept instructor from the client.
      instructor: user.id,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw duplicateSlugError();
    }

    throw error;
  }
}

export async function listCourses(query, user) {
  const options = validateCourseQuery(query, user?.role);
  const conditions = [];

  if (user?.role === "admin") {
    if (options.status) {
      conditions.push({ status: options.status });
    }
  } else if (user?.role === "instructor") {
    if (options.status === "draft") {
      conditions.push({ status: "draft", instructor: user.id });
    } else if (options.status === "published") {
      conditions.push({ status: "published" });
    } else {
      conditions.push({
        $or: [{ status: "published" }, { instructor: user.id }],
      });
    }
  } else {
    conditions.push({ status: "published" });
  }

  if (options.search) {
    const search = new RegExp(escapeRegExp(options.search), "i");

    conditions.push({
      $or: [{ title: search }, { description: search }],
    });
  }

  if (options.category) {
    conditions.push({
      category: new RegExp(`^${escapeRegExp(options.category)}$`, "i"),
    });
  }

  if (options.level) {
    conditions.push({ level: options.level });
  }

  if (options.minPrice !== null || options.maxPrice !== null) {
    const price = {};

    if (options.minPrice !== null) {
      price.$gte = options.minPrice;
    }

    if (options.maxPrice !== null) {
      price.$lte = options.maxPrice;
    }

    conditions.push({ price });
  }

  const filter =
    conditions.length === 0
      ? {}
      : conditions.length === 1
        ? conditions[0]
        : { $and: conditions };

  const skip = (options.page - 1) * options.limit;
  const sort = SORT_OPTIONS[options.sort];

  const [courses, total] = await Promise.all([
    Course.find(filter).sort(sort).skip(skip).limit(options.limit),
    Course.countDocuments(filter),
  ]);

  return {
    courses,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      totalPages: Math.ceil(total / options.limit),
      hasNextPage: options.page * options.limit < total,
      hasPrevPage: options.page > 1,
    },
  };
}

export async function getCourseById(courseId, user) {
  const course = await findCourse(courseId);

  // Hidden drafts look like missing courses to users who cannot manage them.
  if (course.status !== "published" && !canManageCourse(course, user)) {
    throw new AppError("Course not found.", 404);
  }

  return course;
}

export async function updateCourse(courseId, input, user) {
  const course = await findCourse(courseId);

  if (!canManageCourse(course, user)) {
    throw new AppError("You can only update your own courses.", 403);
  }

  if (input.slug && input.slug !== course.slug) {
    await ensureSlugIsFree(input.slug, course._id);
  }

  Object.assign(course, input);

  try {
    await course.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw duplicateSlugError();
    }

    throw error;
  }

  return course;
}

export async function deleteCourse(courseId, user) {
  const course = await findCourse(courseId);

  if (!canManageCourse(course, user)) {
    throw new AppError("You can only delete your own courses.", 403);
  }

  // Remove dependent records with the course so no misleading enrollments
  // or reviews stay behind. Use a transaction when the database supports it.
  await withTransaction(async (session) => {
    const options = sessionOptions(session);

    await Review.deleteMany({ course: course._id }, options);
    await Enrollment.deleteMany({ course: course._id }, options);
    await Course.deleteOne({ _id: course._id }, options);
  });
}
