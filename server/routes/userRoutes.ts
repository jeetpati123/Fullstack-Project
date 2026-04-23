import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import { User } from "../models/User";

export const userRoutes = Router();

// List faculty for student assignment dropdowns
userRoutes.get(
  "/faculty",
  requireAuth,
  requireRole("student"),
  asyncHandler(async (_req, res) => {
    const faculty = await User.find({ role: "faculty" })
      .select("_id name email role")
      .sort({ name: 1 })
      .lean();
    return res.json({ faculty });
  })
);

