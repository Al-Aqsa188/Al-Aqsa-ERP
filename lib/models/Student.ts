import { Schema, model, models } from "mongoose";

export interface IStudent {
  _id?: string;
  rollNo: string;
  name: string;
  fatherName: string;
  phone: string;
  guardianPhone?: string;
  address?: string;
  branchId: string;
  classId?: string | null;
  section: string;
  admissionDate: Date;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    rollNo: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    fatherName: { type: String, required: true },
    phone: { type: String, required: true },
    guardianPhone: { type: String },
    address: { type: String },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    classId: { type: Schema.Types.ObjectId, ref: "Class", default: null },
    section: { type: String, default: "A" },
    admissionDate: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Student = models.Student || model<IStudent>("Student", StudentSchema);

export default Student;