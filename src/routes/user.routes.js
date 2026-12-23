import { Router } from "express";
import {
  getUserDetailsHandler,
  listUsersHandler,
  updateUserRoleHandler,
  updateUserStatusHandler,
} from "../controllers/user.controller.js";
import {
  authorizeRoles,
  verifyToken,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(verifyToken, authorizeRoles("admin"));

router.get("/", listUsersHandler);
router.get("/:id", getUserDetailsHandler);
router.patch("/:id/role", updateUserRoleHandler);
router.patch("/:id/status", updateUserStatusHandler);

export default router;
