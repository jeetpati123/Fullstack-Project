import type { Response } from "express";
import { Certification } from "../models/Certification";
import type { AuthedRequest } from "../middleware/authMiddleware";

export async function getMyCertifications(req: AuthedRequest, res: Response) {
  const items = await Certification.find({ studentId: req.user!.id }).sort({ createdAt: -1 });
  return res.json({ certifications: items });
}

export async function createCertification(req: AuthedRequest, res: Response) {
  const { name, issuer } = req.body as { name?: string; issuer?: string };
  const file = (req as unknown as { file?: Express.Multer.File }).file;
  if (!name || !issuer) return res.status(400).json({ message: "name and issuer are required" });
  if (!file) return res.status(400).json({ message: "certificate file is required" });

  const fileUrl = `/uploads/${file.filename}`;
  const cert = await Certification.create({
    name,
    issuer,
    fileUrl,
    studentId: req.user!.id,
    status: "pending"
  });
  return res.status(201).json({ certification: cert });
}

export async function getPendingCertifications(_req: AuthedRequest, res: Response) {
  const items = await Certification.find({ status: "pending" })
    .populate("studentId", "name email")
    .sort({ createdAt: -1 });
  return res.json({ certifications: items });
}

export async function verifyCertification(req: AuthedRequest, res: Response) {
  const { id } = req.params as { id: string };
  const { status } = req.body as { status?: "approved" | "rejected" };

  if (!status || !["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "status must be approved or rejected" });
  }

  const cert = await Certification.findByIdAndUpdate(id, { status }, { new: true });
  if (!cert) return res.status(404).json({ message: "Certification not found" });
  return res.json({ certification: cert });
}

