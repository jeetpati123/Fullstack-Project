import mongoose, { type InferSchemaType } from "mongoose";
import bcrypt from "bcryptjs";

export type UserRole = "student" | "faculty" | "employer";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, required: true, enum: ["student", "faculty", "employer"] }
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  // Note: `this` is the Mongoose document being saved.
  (this as { password: string }).password = await bcrypt.hash((this as { password: string }).password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate: string) {
  return bcrypt.compare(candidate, (this as { password: string }).password);
};

export type UserDoc = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
  comparePassword(candidate: string): Promise<boolean>;
};

export const User = mongoose.model<UserDoc>("User", userSchema);

