import mongoose from "mongoose";
import { Enrollment } from "../models/enrollment.model.js";
import { Review } from "../models/review.model.js";
import { AppError } from "../utils/AppError.js";

const COURSE_FIELDS = "title thumbnail category level duration rating";

function toStudentObjectId(userId) {
  if (!mongoose.isObjectIdOrHexString(String(userId))) {
    throw new AppError("Invalid user ID.", 400);
  }

  return new mongoose.Types.ObjectId(userId);
}

export async function getStudentDashboard(userId) {
  const studentId = toStudentObjectId(userId);

  // Run the independent reads together to keep the endpoint fast.
  const [statusRows, reviewSummaryRows, enrollmentDocs, reviewDocs] =
    await Promise.all([
      Enrollment.aggregate([
        { $match: { student: studentId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Review.aggregate([
        { $match: { student: studentId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            average: { $avg: "$rating" },
          },
        },
      ]),
      Enrollment.find({ student: studentId })
        .select("_id course status enrolledAt completedAt")
        .populate({ path: "course", select: COURSE_FIELDS })
        .sort({ enrolledAt: -1, _id: -1 })
        .lean(),
      Review.find({ student: studentId })
        .select("_id course rating comment createdAt")
        .populate({ path: "course", select: "title" })
        .sort({ createdAt: -1, _id: -1 })
        .limit(5)
        .lean(),
    ]);

  const counts = {
    pending: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const row of statusRows) {
    if (Object.prototype.hasOwnProperty.call(counts, row._id)) {
      counts[row._id] = row.count;
    }
  }

  const reviewSummary = reviewSummaryRows[0] ?? { total: 0, average: 0 };
  const statistics = {
    totalEnrolledCourses:
      counts.pending + counts.active + counts.completed + counts.cancelled,
    activeCourses: counts.active,
    completedCourses: counts.completed,
    pendingEnrollments: counts.pending,
    cancelledEnrollments: counts.cancelled,
    totalReviews: reviewSummary.total ?? 0,
    averageReviewRating: reviewSummary.average
      ? Math.round(reviewSummary.average * 100) / 100
      : 0,
  };

  // Skip enrollments whose course no longer exists, so the dashboard stays safe.
  const enrolledCourses = enrollmentDocs
    .filter((enrollment) => enrollment.course)
    .map((enrollment) => ({
      enrollmentId: enrollment._id,
      courseId: enrollment.course._id,
      title: enrollment.course.title,
      thumbnail: enrollment.course.thumbnail ?? "",
      category: enrollment.course.category ?? "",
      level: enrollment.course.level ?? "",
      duration: enrollment.course.duration ?? "",
      rating: enrollment.course.rating ?? 0,
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt,
      completedAt: enrollment.completedAt ?? null,
    }));

  const recentEnrollments = enrolledCourses.slice(0, 5);

  const recentCompletions = enrolledCourses
    .filter((course) => course.status === "completed")
    .sort((a, b) => {
      const first = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const second = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return second - first;
    })
    .slice(0, 5);

  const recentReviews = reviewDocs.map((review) => ({
    reviewId: review._id,
    courseId: review.course?._id ?? null,
    courseTitle: review.course?.title ?? null,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  }));

  return {
    statistics,
    enrolledCourses,
    recentEnrollments,
    recentCompletions,
    recentReviews,
  };
}
