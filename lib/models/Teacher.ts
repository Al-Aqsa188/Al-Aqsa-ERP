import { Schema, model, models } from "mongoose";

export interface ITeacher {
  _id?: string;
  empId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  qualification: string;
  experience: string;
  branchId: string;
  attendance: number;
  status: "Active" | "On Leave" | "Inactive";
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const TeacherSchema = new Schema<ITeacher>(
  {
    empId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    subject: { type: String, required: true },
    qualification: { type: String, required: true },
    experience: { type: String, required: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    attendance: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "On Leave", "Inactive"], default: "Active" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Teacher = models.Teacher || model<ITeacher>("Teacher", TeacherSchema);

export default Teacher;