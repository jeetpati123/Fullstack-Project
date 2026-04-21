import type { Response } from "express";
import { Project, type VerificationStatus } from "../models/Project";
import type { AuthedRequest } from "../middleware/authMiddleware";

export async function getAllProjects(_req: AuthedRequest, res: Response) {
  const projects = await Project.find().populate("studentId", "name email role").sort({ createdAt: -1 });
  return res.json({ projects });
}

export async function getMyProjects(req: AuthedRequest, res: Response) {
  const studentId = req.user!.id;
  const projects = await Project.find({ studentId }).sort({ createdAt: -1 });
  return res.json({ projects });
}

export async function createProject(req: AuthedRequest, res: Response) {
  const { title, description } = req.body as { title?: string; description?: string };
  if (!title || !description) return res.status(400).json({ message: "title and description are required" });

  const project = await Project.create({
    title,
    description,
    studentId: req.user!.id,
    status: "pending"
  });
  return res.status(201).json({ project });
}

export async function verifyProject(req: AuthedRequest, res: Response) {
  const { id } = req.params as { id: string };
  const { status } = req.body as { status?: VerificationStatus };

  if (!status || !["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "status must be approved or rejected" });
  }

  const project = await Project.findByIdAndUpdate(id, { status }, { new: true });
  if (!project) return res.status(404).json({ message: "Project not found" });
  return res.json({ project });
}

export async function getPendingProjects(_req: AuthedRequest, res: Response) {
  const projects = await Project.find({ status: "pending" })
    .populate("studentId", "name email")
    .sort({ createdAt: -1 });
  return res.json({ projects });
}

