import { Router } from "express";
import { getStudentDashboardHandler } from "../controllers/dashboard.controller.js";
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

export default router;
