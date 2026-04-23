import mongoose, { type InferSchemaType } from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: String, required: true, trim: true }, 
    verified: { type: Boolean, default: false },
    rejected: { type: Boolean, default: false },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

export type SkillDoc = InferSchemaType<typeof skillSchema> & { _id: mongoose.Types.ObjectId };

export const Skill = mongoose.model<SkillDoc>("Skill", skillSchema);

