import { Router } from "express";
import { getAdminTest, getMe } from "../controllers/auth.controller.js";
import { authorizeRoles, verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/me", verifyToken, getMe);

// Test route for role-based authorization.
router.get("/admin-test", verifyToken, authorizeRoles("admin"), getAdminTest);

export default router;
