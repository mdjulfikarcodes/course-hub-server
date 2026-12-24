import { Course } from "../models/course.model.js";
import { Enrollment } from "../models/enrollment.model.js";
// Register the User model so student fields can be populated safely.
import "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import {
  assertValidCourseId,
  assertValidEnrollmentId,
  validateEnrollmentQuery,
} from "../utils/enrollment.validation.js";
import {
  sessionOptions,
  withTransaction,
} from "../utils/transaction.js";

const COURSE_FIELDS =
  "title slug shortDescription thumbnail category level price duration status instructor";
const SAFE_STUDENT_FIELDS = "name email";

const ALLOWED_TRANSITIONS = {
  pending: ["active", "cancelled"],
  active: ["completed", "cancelled"],
  completed: ["active"],
  cancelled: ["pending"],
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

function duplicateEnrollmentError() {
  return new AppError("You are already enrolled in this course.", 409);
}

async function findEnrollment(enrollmentId) {
  assertValidEnrollmentId(enrollmentId);

  const enrollment = await Enrollment.findById(enrollmentId);

  if (!enrollment) {
    throw new AppError("Enrollment not found.", 404);
  }

  return enrollment;
}

// Adjust the public counter only when an enrollment enters or leaves "active".
async function adjustEnrollmentCount(courseId, difference, session = null) {
  if (difference === 0) {
    return;
  }

  const options = sessionOptions(session);

  if (difference > 0) {
    await Course.updateOne(
      { _id: courseId },
      { $inc: { enrollmentCount: difference } },
      options,
    );
    return;
  }

  // Keep the counter at zero or above if old data is inconsistent.
  await Course.updateOne(
    { _id: courseId, enrollmentCount: { $gt: 0 } },
    { $inc: { enrollmentCount: difference } },
    options,
  );
}

export async function createEnrollment(input, user) {
  const course = await Course.findOne({
    _id: input.courseId,
    status: "published",
  });

  if (!course) {
    throw new AppError("Course not found or not published.", 404);
  }

  if (await Enrollment.exists({ student: user.id, course: course._id })) {
    throw duplicateEnrollmentError();
  }

  const isFree = course.price === 0;
  let enrollment;

  try {
    enrollment = await withTransaction(async (session) => {
      let created;

      try {
        [created] = await Enrollment.create(
          [
            {
              // The student always comes from the verified token.
              student: user.id,
              course: course._id,
              status: isFree ? "active" : "pending",
              enrolledAt: new Date(),
              completedAt: null,
            },
          ],
          sessionOptions(session),
        );

        if (isFree) {
          await adjustEnrollmentCount(course._id, 1, session);
        }

        return created;
      } catch (error) {
        // Without a transaction, remove the new enrollment if the counter fails.
        if (!session && created) {
          await Enrollment.deleteOne({ _id: created._id }).catch(() => {});
        }

        throw error;
      }
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw duplicateEnrollmentError();
    }

    throw error;
  }

  await enrollment.populate("course", COURSE_FIELDS);

  return {
    enrollment,
    message: isFree
      ? "Enrollment created and access is active."
      : "Enrollment created with pending status. Payment is required to activate access.",
  };
}

export async function listMyEnrollments(userId, query) {
  const options = validateEnrollmentQuery(query);
  const filter = { student: userId };

  if (options.status) {
    filter.status = options.status;
  }

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate("course", COURSE_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit),
    Enrollment.countDocuments(filter),
  ]);

  return {
    enrollments,
    pagination: paginationMeta(options.page, options.limit, total),
  };
}

export async function getEnrollment(enrollmentId, user) {
  const enrollment = await findEnrollment(enrollmentId);
  const isAdmin = user.role === "admin";
  const isOwner =
    user.role === "student" && enrollment.student.toString() === user.id;

  // Hide other students' enrollments behind the same response as a missing one.
  if (!isAdmin && !isOwner) {
    throw new AppError("Enrollment not found.", 404);
  }

  await enrollment.populate([
    { path: "course", select: COURSE_FIELDS },
    { path: "student", select: SAFE_STUDENT_FIELDS },
  ]);

  return enrollment;
}

export async function listCourseEnrollments(courseId, user, query) {
  assertValidCourseId(courseId);

  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError("Course not found.", 404);
  }

  if (user.role !== "admin" && course.instructor.toString() !== user.id) {
    throw new AppError(
      "You can only view enrollments for your own courses.",
      403,
    );
  }

  const options = validateEnrollmentQuery(query);
  const filter = { course: course._id };

  if (options.status) {
    filter.status = options.status;
  }

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate("student", SAFE_STUDENT_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit),
    Enrollment.countDocuments(filter),
  ]);

  return {
    course,
    enrollments,
    pagination: paginationMeta(options.page, options.limit, total),
  };
}

export async function listAllEnrollments(query) {
  const options = validateEnrollmentQuery(query, { allowCourseId: true });
  const filter = {};

  if (options.status) {
    filter.status = options.status;
  }

  if (options.courseId) {
    filter.course = options.courseId;
  }

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate("course", COURSE_FIELDS)
      .populate("student", SAFE_STUDENT_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit),
    Enrollment.countDocuments(filter),
  ]);

  return {
    enrollments,
    pagination: paginationMeta(options.page, options.limit, total),
  };
}

export async function updateEnrollmentStatus(enrollmentId, status, user) {
  const enrollment = await findEnrollment(enrollmentId);
  const course = await Course.findById(enrollment.course);

  if (!course) {
    throw new AppError("Course not found.", 404);
  }

  if (user.role !== "admin" && course.instructor.toString() !== user.id) {
    throw new AppError(
      "You can only change enrollments for your own courses.",
      403,
    );
  }

  const allowedStatuses = ALLOWED_TRANSITIONS[enrollment.status] ?? [];

  if (!allowedStatuses.includes(status)) {
    throw new AppError(
      `Cannot change status from ${enrollment.status} to ${status}.`,
      400,
    );
  }

  const previousStatus = enrollment.status;
  const previousCompletedAt = enrollment.completedAt ?? null;

  // Update the status and the counter together. Use the old status in the
  // filter so two requests cannot apply the same transition.
  const updated = await withTransaction(async (session) => {
    const changed = await Enrollment.findOneAndUpdate(
      { _id: enrollment._id, status: previousStatus },
      {
        $set: {
          status,
          completedAt: status === "completed" ? new Date() : null,
        },
      },
      { returnDocument: "after", runValidators: true, ...sessionOptions(session) },
    );

    if (!changed) {
      throw new AppError(
        "The enrollment status changed in another request. Try again.",
        409,
      );
    }

    try {
      const wasActive = previousStatus === "active";
      const isActive = status === "active";

      if (!wasActive && isActive) {
        await adjustEnrollmentCount(course._id, 1, session);
      } else if (wasActive && !isActive) {
        await adjustEnrollmentCount(course._id, -1, session);
      }
    } catch (error) {
      // Without a transaction, restore the old status if the counter fails.
      if (!session) {
        await Enrollment.updateOne(
          { _id: enrollment._id, status },
          { $set: { status: previousStatus, completedAt: previousCompletedAt } },
        ).catch(() => {});
      }

      throw error;
    }

    return changed;
  });

  await updated.populate([
    { path: "course", select: COURSE_FIELDS },
    { path: "student", select: SAFE_STUDENT_FIELDS },
  ]);

  return updated;
}
