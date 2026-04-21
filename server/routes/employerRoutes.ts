import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import { getStudentProfile, listStudents } from "../controllers/employerController";

export const employerRoutes = Router();

employerRoutes.get("/students", requireAuth, requireRole("employer"), asyncHandler(listStudents));
employerRoutes.get("/students/:id", requireAuth, requireRole("employer"), asyncHandler(getStudentProfile));

