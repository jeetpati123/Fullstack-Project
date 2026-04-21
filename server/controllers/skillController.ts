import type { Response } from "express";
import { Skill } from "../models/Skill";
import type { AuthedRequest } from "../middleware/authMiddleware";

export async function getMySkills(req: AuthedRequest, res: Response) {
  const items = await Skill.find({ studentId: req.user!.id }).sort({ createdAt: -1 });
  return res.json({ skills: items });
}

export async function addSkill(req: AuthedRequest, res: Response) {
  const { name, level } = req.body as { name?: string; level?: string };
  if (!name || !level) return res.status(400).json({ message: "name and level are required" });

  const skill = await Skill.create({
    name,
    level,
    verified: false,
    studentId: req.user!.id
  });
  return res.status(201).json({ skill });
}

export async function verifySkill(req: AuthedRequest, res: Response) {
  const { id } = req.params as { id: string };
  const { verified } = req.body as { verified?: boolean };
  if (typeof verified !== "boolean") return res.status(400).json({ message: "verified must be boolean" });

  const skill = await Skill.findByIdAndUpdate(id, { verified }, { new: true });
  if (!skill) return res.status(404).json({ message: "Skill not found" });
  return res.json({ skill });
}

export async function getPendingSkills(_req: AuthedRequest, res: Response) {
  const items = await Skill.find({ verified: false })
    .populate("studentId", "name email")
    .sort({ createdAt: -1 });
  return res.json({ skills: items });
}

