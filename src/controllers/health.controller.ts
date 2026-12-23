import { Request, Response } from "express";
import { getDatabaseState } from "../config/database";

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    status: "ok",
    message: "CourseHub API is running",
    database: getDatabaseState(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
}
