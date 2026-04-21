import type { Request, Response } from "express";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { Certification } from "../models/Certification";
import { Skill } from "../models/Skill";

export async function listStudents(_req: Request, res: Response) {
  const students = await User.find({ role: "student" }).select("name email role").sort({ createdAt: -1 });
  return res.json({ students });
}

export async function getStudentProfile(req: Request, res: Response) {
  const { id } = req.params as { id: string };

  const student = await User.findById(id).select("name email role");
  if (!student) return res.status(404).json({ message: "Student not found" });

  const [projects, certifications, skills] = await Promise.all([
    Project.find({ studentId: id, status: "approved" }).sort({ createdAt: -1 }),
    Certification.find({ studentId: id, status: "approved" }).sort({ createdAt: -1 }),
    Skill.find({ studentId: id, verified: true }).sort({ createdAt: -1 })
  ]);

  return res.json({ student, projects, certifications, skills });
}

