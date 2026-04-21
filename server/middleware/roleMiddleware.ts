import type { NextFunction, Response } from "express";
import type { UserRole } from "../models/User";
import type { AuthedRequest } from "./authMiddleware";

export const requireRole =
  (...allowed: UserRole[]) =>
  (req: AuthedRequest, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role) return res.status(401).json({ message: "Unauthorized" });
    if (!allowed.includes(role)) return res.status(403).json({ message: "Forbidden" });
    next();
  };

