import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { Review } from "../models/review.model.js";
import { User } from "../models/user.model.js";

const SAFE_USER_FIELDS = "_id name email image role status createdAt";
const SAFE_COURSE_FIELDS =
  "_id title thumbnail category status price rating createdAt";

function roundRating(value) {
  return value ? Math.round(value * 100) / 100 : 0;
}

function safeUser(user) {
  return {
    id: user._id,
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? "",
    role: user.role ?? null,
    status: user.status === "suspended" ? "suspended" : "active",
    createdAt: user.createdAt ?? null,
  };
}

export async function getAdminDashboard() {
  const [
    userSummaryRows,
    courseSummaryRows,
    enrollmentSummaryRows,
    reviewSummaryRows,
    recentUserDocs,
    recentCourseDocs,
    recentEnrollmentDocs,
  ] = await Promise.all([
    User.aggregate([
      {
        $facet: {
          byRole: [{ $group: { _id: "$role", count: { $sum: 1 } } }],
          total: [{ $count: "count" }],
        },
      },
    ]),
    Course.aggregate([
      {
        $facet: {
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          total: [{ $count: "count" }],
        },
      },
    ]),
    Enrollment.aggregate([
      {
        $facet: {
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          total: [{ $count: "count" }],
        },
      },
    ]),
    Review.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          average: { $avg: "$rating" },
        },
      },
    ]),
    User.find({})
      .select(SAFE_USER_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .lean(),
    Course.find({})
      .select(SAFE_COURSE_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .lean(),
    Enrollment.find({})
      .select("_id student course status enrolledAt")
      .populate({ path: "student", select: "name image" })
      .populate({ path: "course", select: "title" })
      .sort({ enrolledAt: -1, _id: -1 })
      .limit(5)
      .lean(),
  ]);

  const userSummary = userSummaryRows[0] ?? { byRole: [], total: [] };
  const roleCounts = { student: 0, instructor: 0, admin: 0 };

  for (const row of userSummary.byRole) {
    if (Object.prototype.hasOwnProperty.call(roleCounts, row._id)) {
      roleCounts[row._id] = row.count;
    }
  }

  const courseSummary = courseSummaryRows[0] ?? {
    byStatus: [],
    total: [],
  };
  const courseCounts = { published: 0, draft: 0 };

  for (const row of courseSummary.byStatus) {
    if (Object.prototype.hasOwnProperty.call(courseCounts, row._id)) {
      courseCounts[row._id] = row.count;
    }
  }

  const enrollmentSummary = enrollmentSummaryRows[0] ?? {
    byStatus: [],
    total: [],
  };
  const enrollmentCounts = {
    pending: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const row of enrollmentSummary.byStatus) {
    if (Object.prototype.hasOwnProperty.call(enrollmentCounts, row._id)) {
      enrollmentCounts[row._id] = row.count;
    }
  }

  const reviewSummary = reviewSummaryRows[0] ?? { total: 0, average: 0 };

  const statistics = {
    users: {
      totalUsers: userSummary.total[0]?.count ?? 0,
      totalStudents: roleCounts.student,
      totalInstructors: roleCounts.instructor,
      totalAdmins: roleCounts.admin,
    },
    courses: {
      totalCourses: courseSummary.total[0]?.count ?? 0,
      publishedCourses: courseCounts.published,
      draftCourses: courseCounts.draft,
    },
    enrollments: {
      totalEnrollments: enrollmentSummary.total[0]?.count ?? 0,
      activeEnrollments: enrollmentCounts.active,
      pendingEnrollments: enrollmentCounts.pending,
      completedEnrollments: enrollmentCounts.completed,
      cancelledEnrollments: enrollmentCounts.cancelled,
    },
    reviews: {
      totalReviews: reviewSummary.total ?? 0,
      averageRating: roundRating(reviewSummary.average ?? 0),
    },
  };

  const recentUsers = recentUserDocs.map(safeUser);

  const recentCourses = recentCourseDocs.map((course) => ({
    courseId: course._id,
    title: course.title,
    thumbnail: course.thumbnail ?? "",
    category: course.category,
    status: course.status,
    price: course.price ?? 0,
    rating: course.rating ?? 0,
    createdAt: course.createdAt,
  }));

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

  return {
    statistics,
    recentUsers,
    recentCourses,
    recentEnrollments,
  };
}
