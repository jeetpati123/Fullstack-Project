import type { Request, Response } from "express";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/User";
import type { JwtUserPayload } from "../types/auth";

function signToken(payload: JwtUserPayload) {
  const secret: Secret = env.jwtSecret;
  const options: SignOptions = { expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"] };
  return jwt.sign(payload, secret, options);
}

export async function register(req: Request, res: Response) {
  const { name, email, password, role } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    role?: "student" | "faculty" | "employer";
  };

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "name, email, password, role are required" });
  }

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: "Email already registered" });

  const user = await User.create({ name, email, password, role });

  const payload: JwtUserPayload = {
    id: user._id.toString(),
    role: user.role,
    name: user.name,
    email: user.email
  };

  const token = signToken(payload);
  return res.status(201).json({ token, user: payload });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ message: "email and password are required" });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const payload: JwtUserPayload = {
    id: user._id.toString(),
    role: user.role,
    name: user.name,
    email: user.email
  };

  const token = signToken(payload);
  return res.json({ token, user: payload });
}

