import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import { upload } from "../config/upload";
import {
  createCertification,
  getMyCertifications,
  getPendingCertifications,
  verifyCertification
} from "../controllers/certificationController";

export const certificationRoutes = Router();

certificationRoutes.get("/mine", requireAuth, requireRole("student"), asyncHandler(getMyCertifications));
certificationRoutes.post(
  "/",
  requireAuth,
  requireRole("student"),
  upload.single("file"),
  asyncHandler(createCertification)
);

certificationRoutes.get("/pending", requireAuth, requireRole("faculty"), asyncHandler(getPendingCertifications));
certificationRoutes.put("/verify/:id", requireAuth, requireRole("faculty"), asyncHandler(verifyCertification));

