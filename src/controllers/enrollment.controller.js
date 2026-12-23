import {
  createEnrollment,
  getEnrollment,
  listAllEnrollments,
  listCourseEnrollments,
  listMyEnrollments,
  updateEnrollmentStatus,
} from "../services/enrollment.service.js";
import {
  validateCreateEnrollmentInput,
  validateStatusInput,
} from "../utils/enrollment.validation.js";

export async function createEnrollmentHandler(req, res) {
  const input = validateCreateEnrollmentInput(req.body);
  const result = await createEnrollment(input, req.user);

  res.status(201).json({
    status: "ok",
    message: result.message,
    enrollment: result.enrollment,
  });
}

export async function listMyEnrollmentsHandler(req, res) {
  const result = await listMyEnrollments(req.user.id, req.query);

  res.status(200).json({
    status: "ok",
    enrollments: result.enrollments,
    pagination: result.pagination,
  });
}

export async function getEnrollmentHandler(req, res) {
  const enrollment = await getEnrollment(req.params.id, req.user);

  res.status(200).json({
    status: "ok",
    enrollment,
  });
}

export async function listCourseEnrollmentsHandler(req, res) {
  const result = await listCourseEnrollments(
    req.params.courseId,
    req.user,
    req.query,
  );

  res.status(200).json({
    status: "ok",
    course: result.course,
    enrollments: result.enrollments,
    pagination: result.pagination,
  });
}

export async function listAllEnrollmentsHandler(req, res) {
  const result = await listAllEnrollments(req.query);

  res.status(200).json({
    status: "ok",
    enrollments: result.enrollments,
    pagination: result.pagination,
  });
}

export async function updateEnrollmentStatusHandler(req, res) {
  const status = validateStatusInput(req.body);
  const enrollment = await updateEnrollmentStatus(
    req.params.id,
    status,
    req.user,
  );

  res.status(200).json({
    status: "ok",
    message: "Enrollment status updated.",
    enrollment,
  });
}
