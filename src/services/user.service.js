import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
import { User } from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import {
  assertValidUserId,
  validateUserQuery,
} from "../utils/user.validation.js";

const SAFE_USER_FIELDS = "_id name email image role status createdAt";
const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
};

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

function emptyEnrollmentSummary() {
  return {
    totalEnrollments: 0,
    activeEnrollments: 0,
    pendingEnrollments: 0,
    completedEnrollments: 0,
    cancelledEnrollments: 0,
  };
}

function emptyCourseSummary() {
  return {
    totalCourses: 0,
    publishedCourses: 0,
    draftCourses: 0,
    totalStudents: 0,
    totalEnrollments: 0,
  };
}

async function getStudentEnrollmentSummary(studentId) {
  const rows = await Enrollment.aggregate([
    { $match: { student: studentId } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const summary = emptyEnrollmentSummary();

  for (const row of rows) {
    if (row._id === "active") {
      summary.activeEnrollments = row.count;
    } else if (row._id === "pending") {
      summary.pendingEnrollments = row.count;
    } else if (row._id === "completed") {
      summary.completedEnrollments = row.count;
    } else if (row._id === "cancelled") {
      summary.cancelledEnrollments = row.count;
    }
  }

  summary.totalEnrollments =
    summary.activeEnrollments +
    summary.pendingEnrollments +
    summary.completedEnrollments +
    summary.cancelledEnrollments;

  return summary;
}

async function getInstructorCourseSummary(instructorId) {
  const courses = await Course.find({ instructor: instructorId })
    .select("_id status")
    .lean();

  const summary = emptyCourseSummary();
  summary.totalCourses = courses.length;
  summary.publishedCourses = courses.filter(
    (course) => course.status === "published",
  ).length;
  summary.draftCourses = courses.filter(
    (course) => course.status === "draft",
  ).length;

  if (courses.length === 0) {
    return summary;
  }

  const courseIds = courses.map((course) => course._id);
  const [rows] = await Enrollment.aggregate([
    { $match: { course: { $in: courseIds } } },
    {
      $facet: {
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        uniqueStudents: [
          { $group: { _id: "$student" } },
          { $count: "count" },
        ],
      },
    },
  ]);

  const courseEnrollments = rows ?? { byStatus: [], uniqueStudents: [] };
  summary.totalStudents = courseEnrollments.uniqueStudents[0]?.count ?? 0;

  for (const row of courseEnrollments.byStatus) {
    summary.totalEnrollments += row.count;
  }

  return summary;
}

export async function listUsers(query) {
  const options = validateUserQuery(query);
  const conditions = [];

  if (options.search) {
    const search = new RegExp(escapeRegExp(options.search), "i");
    conditions.push({
      $or: [{ name: search }, { email: search }],
    });
  }

  if (options.role) {
    conditions.push({ role: options.role });
  }

  if (options.status === "active") {
    conditions.push({
      $or: [
        { status: "active" },
        { status: { $exists: false } },
        { status: null },
      ],
    });
  } else if (options.status === "suspended") {
    conditions.push({ status: "suspended" });
  }

  const filter =
    conditions.length === 0
      ? {}
      : conditions.length === 1
        ? conditions[0]
        : { $and: conditions };

  const skip = (options.page - 1) * options.limit;
  const sort = SORT_OPTIONS[options.sort];

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(SAFE_USER_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(options.limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users: users.map(safeUser),
    pagination: paginationMeta(options.page, options.limit, total),
  };
}

export async function getUserDetails(userId) {
  assertValidUserId(userId);

  const user = await User.findById(userId).select(SAFE_USER_FIELDS).lean();

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  let enrollmentSummary = emptyEnrollmentSummary();
  let courseSummary = emptyCourseSummary();

  if (user.role === "student") {
    enrollmentSummary = await getStudentEnrollmentSummary(user._id);
  } else if (user.role === "instructor") {
    courseSummary = await getInstructorCourseSummary(user._id);
  }

  return {
    ...safeUser(user),
    enrollmentSummary,
    courseSummary,
  };
}

export async function updateUserRole(userId, role, actor) {
  assertValidUserId(userId);

  if (String(userId) === String(actor.id) && role !== "admin") {
    throw new AppError("You cannot remove your own admin role.", 400);
  }

  const user = await User.findById(userId).select(SAFE_USER_FIELDS).lean();

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: { role } },
    { returnDocument: "after", runValidators: true },
  )
    .select(SAFE_USER_FIELDS)
    .lean();

  if (!updated) {
    throw new AppError("User not found.", 404);
  }

  return safeUser(updated);
}

export async function updateUserStatus(userId, status, actor) {
  assertValidUserId(userId);

  if (String(userId) === String(actor.id) && status === "suspended") {
    throw new AppError("You cannot suspend your own account.", 400);
  }

  const user = await User.findById(userId).select(SAFE_USER_FIELDS).lean();

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: { status } },
    { returnDocument: "after", runValidators: true },
  )
    .select(SAFE_USER_FIELDS)
    .lean();

  if (!updated) {
    throw new AppError("User not found.", 404);
  }

  return safeUser(updated);
}
