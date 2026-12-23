import { Router } from "express";
import {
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

export default router;
