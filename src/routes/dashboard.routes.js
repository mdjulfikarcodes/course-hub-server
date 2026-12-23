import { Router } from "express";
import {
  getAdminDashboardHandler,
  getInstructorDashboardHandler,
  getStudentDashboardHandler,
} from "../controllers/dashboard.controller.js";
import {
  authorizeRoles,
  verifyToken,
} from "../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/student",
  verifyToken,
  authorizeRoles("student"),
  getStudentDashboardHandler,
);

router.get(
  "/instructor",
  verifyToken,
  authorizeRoles("instructor"),
  getInstructorDashboardHandler,
);

router.get(
  "/admin",
  verifyToken,
  authorizeRoles("admin"),
  getAdminDashboardHandler,
);

export default router;
