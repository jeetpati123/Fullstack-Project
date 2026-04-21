import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import {
  createProject,
  getAllProjects,
  getMyProjects,
  getPendingProjects,
  verifyProject
} from "../controllers/projectController";

export const projectRoutes = Router();

// required endpoints
projectRoutes.get("/", requireAuth, asyncHandler(getAllProjects));
projectRoutes.post("/", requireAuth, requireRole("student"), asyncHandler(createProject));
projectRoutes.put("/verify/:id", requireAuth, requireRole("faculty"), asyncHandler(verifyProject));

// extra helpful endpoints for dashboards
projectRoutes.get("/mine", requireAuth, requireRole("student"), asyncHandler(getMyProjects));
projectRoutes.get("/pending", requireAuth, requireRole("faculty"), asyncHandler(getPendingProjects));

