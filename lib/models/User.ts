import mongoose, { Schema, model, models } from "mongoose";

export type Role = "SUPER_ADMIN" | "BRANCH_ADMIN" | "ACCOUNTANT" | "TEACHER" | "VIEWER";

export interface IUser {
  _id?: string;
  email: string;
  password: string;
  name: string;
  role: Role;
  branchId?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  lastLoginAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "BRANCH_ADMIN", "ACCOUNTANT", "TEACHER", "VIEWER"],
      default: "VIEWER",
    },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", default: null },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const User = models.User || model<IUser>("User", UserSchema);

export default User;