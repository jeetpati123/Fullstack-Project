import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import { addSkill, getMySkills, getPendingSkills, verifySkill } from "../controllers/skillController";

export const skillRoutes = Router();

skillRoutes.get("/mine", requireAuth, requireRole("student"), asyncHandler(getMySkills));
skillRoutes.post("/", requireAuth, requireRole("student"), asyncHandler(addSkill));

skillRoutes.get("/pending", requireAuth, requireRole("faculty"), asyncHandler(getPendingSkills));
skillRoutes.put("/verify/:id", requireAuth, requireRole("faculty"), asyncHandler(verifySkill));

