import type { Response } from "express";
import { Skill } from "../models/Skill";
import type { AuthedRequest } from "../middleware/authMiddleware";

export async function getMySkills(req: AuthedRequest, res: Response) {
  const items = await Skill.find({ studentId: req.user!.id }).sort({ createdAt: -1 });
  return res.json({ skills: items });
}

export async function addSkill(req: AuthedRequest, res: Response) {
  const { name, level, facultyId } = req.body as { name?: string; level?: string; facultyId?: string };
  if (!name || !level || !facultyId) {
    return res.status(400).json({ message: "name, level, and facultyId are required" });
  }

  const skill = await Skill.create({
    name,
    level,
    verified: false,
    rejected: false,
    studentId: req.user!.id,
    facultyId
  });
  return res.status(201).json({ skill });
}

export async function verifySkill(req: AuthedRequest, res: Response) {
  const { id } = req.params as { id: string };
  const { verified, rejected } = req.body as { verified?: boolean; rejected?: boolean };
  const hasVerified = typeof verified === "boolean";
  const hasRejected = typeof rejected === "boolean";
  if (!hasVerified && !hasRejected) {
    return res.status(400).json({ message: "Send verified or rejected as boolean" });
  }

  // approve => verified true, rejected false
  // reject  => rejected true, verified false
  const update: { verified?: boolean; rejected?: boolean } = {};
  if (hasVerified) update.verified = verified;
  if (hasRejected) update.rejected = rejected;
  if (verified === true) update.rejected = false;
  if (rejected === true) update.verified = false;

  const existing = await Skill.findById(id);
  if (!existing) return res.status(404).json({ message: "Skill not found" });
  if (String(existing.facultyId) !== req.user!.id) {
    return res.status(403).json({ message: "Not allowed to verify this skill" });
  }

  const skill = await Skill.findByIdAndUpdate(id, update, { new: true });
  if (!skill) return res.status(404).json({ message: "Skill not found" });
  return res.json({ skill });
}

export async function getPendingSkills(req: AuthedRequest, res: Response) {
  const facultyId = req.user!.id;
  const items = await Skill.find({ facultyId, verified: false, rejected: false })
    .populate("studentId", "name email")
    .sort({ createdAt: -1 });
  return res.json({ skills: items });
}

