import mongoose, { type InferSchemaType } from "mongoose";

export type VerificationStatus = "pending" | "approved" | "rejected";

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
  },
  { timestamps: true }
);

export type CertificationDoc = InferSchemaType<typeof certificationSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Certification = mongoose.model<CertificationDoc>("Certification", certificationSchema);

