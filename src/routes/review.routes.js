import { Router } from "express";
import {
  createReviewHandler,
  deleteReviewHandler,
  getReviewHandler,
  listCourseReviewsHandler,
  listMyReviewsHandler,
  updateReviewHandler,
} from "../controllers/review.controller.js";
import {
  authorizeRoles,
  verifyToken,
} from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  verifyToken,
  authorizeRoles("student"),
  createReviewHandler,
);

// Static routes must come before "/:id".
router.get(
  "/my-reviews",
  verifyToken,
  authorizeRoles("student"),
  listMyReviewsHandler,
);

router.get("/course/:courseId", listCourseReviewsHandler);

router.get("/:id", getReviewHandler);

router.patch(
  "/:id",
  verifyToken,
  authorizeRoles("student", "admin"),
  updateReviewHandler,
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("student", "admin"),
  deleteReviewHandler,
);

export default router;
