import { getStudentDashboard } from "../services/dashboard.service.js";

export async function getStudentDashboardHandler(req, res) {
  const data = await getStudentDashboard(req.user.id);

  res.status(200).json({
    success: true,
    message: "Student dashboard retrieved successfully",
    data,
  });
}
