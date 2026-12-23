import {
  createReview,
  deleteReview,
  getReview,
  listCourseReviews,
  listMyReviews,
  updateReview,
} from "../services/review.service.js";
import {
  validateCreateReviewInput,
  validateUpdateReviewInput,
} from "../utils/review.validation.js";

export async function createReviewHandler(req, res) {
  const input = validateCreateReviewInput(req.body);
  const review = await createReview(input, req.user);

  res.status(201).json({
    status: "ok",
    review,
  });
}

export async function listCourseReviewsHandler(req, res) {
  const result = await listCourseReviews(req.params.courseId, req.query);

  res.status(200).json({
    status: "ok",
    reviews: result.reviews,
    pagination: result.pagination,
  });
}

export async function listMyReviewsHandler(req, res) {
  const result = await listMyReviews(req.user.id, req.query);

  res.status(200).json({
    status: "ok",
    reviews: result.reviews,
    pagination: result.pagination,
  });
}

export async function getReviewHandler(req, res) {
  const review = await getReview(req.params.id);

  res.status(200).json({
    status: "ok",
    review,
  });
}

export async function updateReviewHandler(req, res) {
  const input = validateUpdateReviewInput(req.body);
  const review = await updateReview(req.params.id, input, req.user);

  res.status(200).json({
    status: "ok",
    review,
  });
}

export async function deleteReviewHandler(req, res) {
  await deleteReview(req.params.id, req.user);

  res.status(200).json({
    status: "ok",
    message: "Review deleted.",
  });
}
