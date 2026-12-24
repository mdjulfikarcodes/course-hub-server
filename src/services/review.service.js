import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Review } from "../models/review.model.js";
// Register the User model so student fields can be populated safely.
import "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import {
  assertValidCourseId,
  assertValidReviewId,
  validateReviewQuery,
} from "../utils/review.validation.js";
import {
  sessionOptions,
  withTransaction,
} from "../utils/transaction.js";

const SAFE_STUDENT_FIELDS = "name image";
const COURSE_FIELDS = "title slug thumbnail status";

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  highest_rating: { rating: -1, createdAt: -1 },
  lowest_rating: { rating: 1, createdAt: 1 },
};

function paginationMeta(page, limit, total) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasNextPage: page * limit < total,
    hasPrevPage: page > 1,
  };
}

function isDuplicateKeyError(error) {
  return Boolean(error) && error.code === 11000;
}

function duplicateReviewError() {
  return new AppError("You have already reviewed this course.", 409);
}

async function findReview(reviewId, session = null) {
  assertValidReviewId(reviewId);

  const query = Review.findById(reviewId);

  if (session) {
    query.session(session);
  }

  const review = await query;

  if (!review) {
    throw new AppError("Review not found.", 404);
  }

  return review;
}

// Rebuild the average from the source reviews, so it cannot drift.
async function recalculateCourseRating(courseId, session = null) {
  const aggregate = Review.aggregate([
    { $match: { course: new mongoose.Types.ObjectId(courseId) } },
    { $group: { _id: null, average: { $avg: "$rating" } } },
  ]);

  if (session) {
    aggregate.session(session);
  }

  const [result] = await aggregate;
  const average = result?.average ?? 0;
  const rating = Math.round(average * 100) / 100;

  await Course.updateOne(
    { _id: courseId },
    { $set: { rating } },
    sessionOptions(session),
  );

  return rating;
}

function canManageReview(review, user) {
  return user.role === "admin" || review.student.toString() === user.id;
}

export async function createReview(input, user) {
  const course = await Course.findOne({
    _id: input.courseId,
    status: "published",
  });

  if (!course) {
    throw new AppError("Course not found or not published.", 404);
  }

  const enrollment = await Enrollment.findOne({
    student: user.id,
    course: course._id,
    status: { $in: ["active", "completed"] },
  });

  if (!enrollment) {
    throw new AppError(
      "Only students with an active or completed enrollment can review this course.",
      403,
    );
  }

  if (await Review.exists({ student: user.id, course: course._id })) {
    throw duplicateReviewError();
  }

  let review;

  try {
    review = await withTransaction(async (session) => {
      let created;

      try {
        [created] = await Review.create(
          [
            {
              // The student always comes from the verified token.
              student: user.id,
              course: course._id,
              rating: input.rating,
              comment: input.comment,
            },
          ],
          sessionOptions(session),
        );

        await recalculateCourseRating(course._id, session);

        return created;
      } catch (error) {
        // Without a transaction, remove the review and restore the rating
        // if the rating update fails.
        if (!session && created) {
          await Review.deleteOne({ _id: created._id }).catch(() => {});
          await recalculateCourseRating(course._id).catch(() => {});
        }

        throw error;
      }
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw duplicateReviewError();
    }

    throw error;
  }

  await review.populate("student", SAFE_STUDENT_FIELDS);

  return review;
}

export async function listCourseReviews(courseId, query) {
  assertValidCourseId(courseId);

  const course = await Course.findOne({
    _id: courseId,
    status: "published",
  });

  if (!course) {
    throw new AppError("Course not found or not published.", 404);
  }

  const options = validateReviewQuery(query);
  const filter = { course: course._id };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("student", SAFE_STUDENT_FIELDS)
      .sort(SORT_OPTIONS[options.sort])
      .skip((options.page - 1) * options.limit)
      .limit(options.limit),
    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: paginationMeta(options.page, options.limit, total),
  };
}

export async function listMyReviews(userId, query) {
  const options = validateReviewQuery(query);
  const filter = { student: userId };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("course", COURSE_FIELDS)
      .sort(SORT_OPTIONS[options.sort])
      .skip((options.page - 1) * options.limit)
      .limit(options.limit),
    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: paginationMeta(options.page, options.limit, total),
  };
}

export async function getReview(reviewId) {
  const review = await findReview(reviewId);

  // Reviews of drafts or deleted courses are not public.
  const course = await Course.findById(review.course).select("status").lean();

  if (!course || course.status !== "published") {
    throw new AppError("Review not found.", 404);
  }

  await review.populate("student", SAFE_STUDENT_FIELDS);

  return review;
}

export async function updateReview(reviewId, input, user) {
  return withTransaction(async (session) => {
    const review = await findReview(reviewId, session);

    if (!canManageReview(review, user)) {
      throw new AppError("You can only update your own reviews.", 403);
    }

    const previousRating = review.rating;
    const previousComment = review.comment;

    Object.assign(review, input);
    await review.save(session ? { session } : undefined);

    try {
      await recalculateCourseRating(review.course, session);
    } catch (error) {
      // Without a transaction, restore the old review and rating.
      if (!session) {
        await Review.updateOne(
          { _id: review._id },
          { $set: { rating: previousRating, comment: previousComment } },
        ).catch(() => {});
        await recalculateCourseRating(review.course).catch(() => {});
      }

      throw error;
    }

    await review.populate("student", SAFE_STUDENT_FIELDS);

    return review;
  });
}

export async function deleteReview(reviewId, user) {
  await withTransaction(async (session) => {
    const review = await findReview(reviewId, session);

    if (!canManageReview(review, user)) {
      throw new AppError("You can only delete your own reviews.", 403);
    }

    const snapshot = {
      _id: review._id,
      student: review.student,
      course: review.course,
      rating: review.rating,
      comment: review.comment,
    };

    await review.deleteOne(session ? { session } : undefined);

    try {
      await recalculateCourseRating(review.course, session);
    } catch (error) {
      // Without a transaction, put the review back and recalculate again.
      if (!session) {
        await Review.create([snapshot]).catch(() => {});
        await recalculateCourseRating(review.course).catch(() => {});
      }

      throw error;
    }
  });
}
