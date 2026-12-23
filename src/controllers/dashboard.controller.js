import { getAdminDashboard } from "../services/admin-dashboard.service.js";
import { getStudentDashboard } from "../services/dashboard.service.js";
import { getInstructorDashboard } from "../services/instructor-dashboard.service.js";

export async function getStudentDashboardHandler(req, res) {
  const data = await getStudentDashboard(req.user.id);

  res.status(200).json({
    success: true,
    message: "Student dashboard retrieved successfully",
    data,
  });
}

export async function getInstructorDashboardHandler(req, res) {
  const data = await getInstructorDashboard(req.user.id);

  res.status(200).json({
    success: true,
    message: "Instructor dashboard retrieved successfully",
    data,
  });
}

export async function getAdminDashboardHandler(req, res) {
  const data = await getAdminDashboard();

  res.status(200).json({
    success: true,
    message: "Admin dashboard retrieved successfully",
    data,
  });
}
