import {
  createCourse,
  deleteCourse,
  getCourseById,
  listCourses,
  updateCourse,
} from "../services/course.service.js";
import {
  validateCreateCourseInput,
  validateUpdateCourseInput,
} from "../utils/course.validation.js";

export async function createCourseHandler(req, res) {
  const input = validateCreateCourseInput(req.body);
  const course = await createCourse(input, req.user);

  res.status(201).json({
    status: "ok",
    course,
  });
}

export async function listCoursesHandler(req, res) {
  const result = await listCourses(req.query, req.user);

  res.status(200).json({
    status: "ok",
    courses: result.courses,
    pagination: result.pagination,
  });
}

export async function getCourseHandler(req, res) {
  const course = await getCourseById(req.params.id, req.user);

  res.status(200).json({
    status: "ok",
    course,
  });
}

export async function updateCourseHandler(req, res) {
  const input = validateUpdateCourseInput(req.body);
  const course = await updateCourse(req.params.id, input, req.user);

  res.status(200).json({
    status: "ok",
    course,
  });
}

export async function deleteCourseHandler(req, res) {
  await deleteCourse(req.params.id, req.user);

  res.status(200).json({
    status: "ok",
    message: "Course deleted.",
  });
}
