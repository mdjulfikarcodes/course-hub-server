import { Router } from "express";
import {
  createCourseHandler,
  deleteCourseHandler,
  getCourseHandler,
  listCoursesHandler,
  updateCourseHandler,
} from "../controllers/course.controller.js";
import {
  authorizeRoles,
  optionalAuth,
  verifyToken,
} from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  createCourseHandler,
);

router.get("/", optionalAuth, listCoursesHandler);

router.get("/:id", optionalAuth, getCourseHandler);

router.patch(
  "/:id",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  updateCourseHandler,
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  deleteCourseHandler,
);

export default router;
