import path from "path";
import fs from "fs";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { env } from "./config/env";
import { connectDb } from "./config/db";
import { authRoutes } from "./routes/authRoutes";
import { projectRoutes } from "./routes/projectRoutes";
import { certificationRoutes } from "./routes/certificationRoutes";
import { skillRoutes } from "./routes/skillRoutes";
import { employerRoutes } from "./routes/employerRoutes";
import { userRoutes } from "./routes/userRoutes";

async function main() {
  await connectDb(env.mongoUri);

  const app = express();

  const publicDir = path.join(process.cwd(), "public");
  const uploadsDir = path.join(publicDir, "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use("/uploads", express.static(uploadsDir));
  app.use("/", express.static(publicDir));

  app.get("/", (_req, res) => res.redirect("/html/index.html"));

  app.use("/api/auth", authRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/certifications", certificationRoutes);
  app.use("/api/skills", skillRoutes);
  app.use("/api/employer", employerRoutes);
  app.use("/api/users", userRoutes);

  app.use((_req, res) => res.status(404).json({ message: "Not found" }));

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : "Server error";
    return res.status(500).json({ message });
  });

  app.listen(env.port, () => {
    // keep console minimal and readable
    console.log(`Server running on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

