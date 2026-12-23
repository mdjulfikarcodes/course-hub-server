import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Review } from "../models/review.model.js";
import { AppError } from "../utils/AppError.js";

const COURSE_FIELDS =
  "title thumbnail category status price rating createdAt enrollmentCount";

function toInstructorObjectId(userId) {
  if (!mongoose.isObjectIdOrHexString(String(userId))) {
    throw new AppError("Invalid user ID.", 400);
  }

  return new mongoose.Types.ObjectId(userId);
}

function roundRating(value) {
  return value ? Math.round(value * 100) / 100 : 0;
}

function emptyDashboard() {
  return {
    statistics: {
      totalCourses: 0,
      publishedCourses: 0,
      draftCourses: 0,
      totalStudents: 0,
      totalActiveEnrollments: 0,
      totalCompletedEnrollments: 0,
      totalPendingEnrollments: 0,
      totalReviews: 0,
      averageCourseRating: 0,
    },
    coursePerformance: [],
    recentEnrollments: [],
    recentReviews: [],
  };
}

export async function getInstructorDashboard(userId) {
  const instructorId = toInstructorObjectId(userId);

  const courses = await Course.find({ instructor: instructorId })
    .select(COURSE_FIELDS)
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  if (courses.length === 0) {
    return emptyDashboard();
  }

  const courseIds = courses.map((course) => course._id);

  // All reads are bounded to this instructor's courses. They run together,
  // so the dashboard needs no per-course follow-up queries.
  const [enrollmentSummaryRows, reviewSummaryRows, recentEnrollmentDocs, recentReviewDocs] =
    await Promise.all([
      Enrollment.aggregate([
        { $match: { course: { $in: courseIds } } },
        {
          $facet: {
            byStatus: [
              { $group: { _id: "$status", count: { $sum: 1 } } },
            ],
            byCourse: [
              {
                $group: {
                  _id: { course: "$course", status: "$status" },
                  count: { $sum: 1 },
                },
              },
            ],
            uniqueStudents: [
              { $group: { _id: "$student" } },
              { $count: "count" },
            ],
          },
        },
      ]),
      Review.aggregate([
        { $match: { course: { $in: courseIds } } },
        {
          $group: {
            _id: "$course",
            count: { $sum: 1 },
            average: { $avg: "$rating" },
          },
        },
      ]),
      Enrollment.find({ course: { $in: courseIds } })
        .select("_id student course status enrolledAt")
        .populate({ path: "student", select: "name image" })
        .populate({ path: "course", select: "title" })
        .sort({ enrolledAt: -1, _id: -1 })
        .limit(5)
        .lean(),
      Review.find({ course: { $in: courseIds } })
        .select("_id student course rating comment createdAt")
        .populate({ path: "student", select: "name image" })
        .populate({ path: "course", select: "title" })
        .sort({ createdAt: -1, _id: -1 })
        .limit(5)
        .lean(),
    ]);

  const enrollmentSummary = enrollmentSummaryRows[0] ?? {
    byStatus: [],
    byCourse: [],
    uniqueStudents: [],
  };

  const statusTotals = {
    pending: 0,
    active: 0,
    completed: 0,
  };

  for (const row of enrollmentSummary.byStatus) {
    if (Object.prototype.hasOwnProperty.call(statusTotals, row._id)) {
      statusTotals[row._id] = row.count;
    }
  }

  const perCourseCounts = new Map();
  for (const row of enrollmentSummary.byCourse) {
    const courseId = String(row._id.course);
    const counts = perCourseCounts.get(courseId) ?? {
      pending: 0,
      active: 0,
      completed: 0,
      cancelled: 0,
    };

    if (Object.prototype.hasOwnProperty.call(counts, row._id.status)) {
      counts[row._id.status] = row.count;
    }

    perCourseCounts.set(courseId, counts);
  }

  const reviewsByCourse = new Map();
  let totalReviews = 0;
  let ratingSum = 0;

  for (const row of reviewSummaryRows) {
    reviewsByCourse.set(String(row._id), row.count);
    totalReviews += row.count;
    ratingSum += (row.average ?? 0) * row.count;
  }

  const coursePerformance = courses.map((course) => {
    const counts = perCourseCounts.get(String(course._id)) ?? {
      pending: 0,
      active: 0,
      completed: 0,
      cancelled: 0,
    };

    return {
      courseId: course._id,
      title: course.title,
      thumbnail: course.thumbnail ?? "",
      category: course.category,
      status: course.status,
      price: course.price ?? 0,
      rating: course.rating ?? 0,
      enrollmentCount:
        counts.pending + counts.active + counts.completed + counts.cancelled,
      activeEnrollments: counts.active,
      completedEnrollments: counts.completed,
      pendingEnrollments: counts.pending,
      totalReviews: reviewsByCourse.get(String(course._id)) ?? 0,
      createdAt: course.createdAt,
    };
  });

  const statistics = {
    totalCourses: courses.length,
    publishedCourses: courses.filter((course) => course.status === "published")
      .length,
    draftCourses: courses.filter((course) => course.status === "draft").length,
    totalStudents: enrollmentSummary.uniqueStudents[0]?.count ?? 0,
    totalActiveEnrollments: statusTotals.active,
    totalCompletedEnrollments: statusTotals.completed,
    totalPendingEnrollments: statusTotals.pending,
    totalReviews,
    averageCourseRating: roundRating(
      totalReviews > 0 ? ratingSum / totalReviews : 0,
    ),
  };

  const recentEnrollments = recentEnrollmentDocs.map((enrollment) => ({
    enrollmentId: enrollment._id,
    student: {
      id: enrollment.student?._id ?? null,
      name: enrollment.student?.name ?? null,
      image: enrollment.student?.image ?? null,
    },
    courseId: enrollment.course?._id ?? null,
    courseTitle: enrollment.course?.title ?? null,
    status: enrollment.status,
    enrolledAt: enrollment.enrolledAt,
  }));

  const recentReviews = recentReviewDocs.map((review) => ({
    reviewId: review._id,
    student: {
      id: review.student?._id ?? null,
      name: review.student?.name ?? null,
      image: review.student?.image ?? null,
    },
    courseId: review.course?._id ?? null,
    courseTitle: review.course?.title ?? null,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt,
  }));

  return {
    statistics,
    coursePerformance,
    recentEnrollments,
    recentReviews,
  };
}
