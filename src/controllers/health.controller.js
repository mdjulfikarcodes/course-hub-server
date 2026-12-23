import { getDatabaseState } from "../config/database.js";

export function getHealth(_req, res) {
  res.status(200).json({
    status: "ok",
    message: "CourseHub API is running",
    database: getDatabaseState(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
}
