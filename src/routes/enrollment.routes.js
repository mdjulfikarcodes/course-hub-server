import { Router } from "express";
import {
  createEnrollmentHandler,
  getEnrollmentHandler,
  listAllEnrollmentsHandler,
  listCourseEnrollmentsHandler,
  listMyEnrollmentsHandler,
  updateEnrollmentStatusHandler,
} from "../controllers/enrollment.controller.js";
import {
  authorizeRoles,
  verifyToken,
} from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  verifyToken,
  authorizeRoles("student"),
  createEnrollmentHandler,
);

router.get(
  "/",
  verifyToken,
  authorizeRoles("admin"),
  listAllEnrollmentsHandler,
);

// Static routes must come before "/:id".
router.get(
  "/my-enrollments",
  verifyToken,
  authorizeRoles("student"),
  listMyEnrollmentsHandler,
);

router.get(
  "/course/:courseId",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  listCourseEnrollmentsHandler,
);

router.get("/:id", verifyToken, getEnrollmentHandler);

router.patch(
  "/:id/status",
  verifyToken,
  authorizeRoles("instructor", "admin"),
  updateEnrollmentStatusHandler,
);

export default router;
