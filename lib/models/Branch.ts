import { Schema, model, models } from "mongoose";

export interface IBranch {
  _id?: string;
  code: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  principal: string;
  students: number;
  teachers: number;
  attendance: number;
  feeRecovery: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const BranchSchema = new Schema<IBranch>(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    principal: { type: String, required: true },
    students: { type: Number, default: 0 },
    teachers: { type: Number, default: 0 },
    attendance: { type: Number, default: 0 },
    feeRecovery: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Branch = models.Branch || model<IBranch>("Branch", BranchSchema);

export default Branch;