import { Schema, model, models } from "mongoose";

export interface IAdmission {
  appNo: string;
  name: string;
  fatherName: string;
  branchId: string;
  classApplied: string;
  phone: string;
  address?: string;
  submittedOn: Date;
  status: "PENDING" | "APPROVED" | "REJECTED";
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AdmissionSchema = new Schema<IAdmission>(
  {
    appNo: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    fatherName: { type: String, required: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    classApplied: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String },
    submittedOn: { type: Date, default: Date.now },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    notes: { type: String },
  },
  { timestamps: true }
);

const Admission = models.Admission || model<IAdmission>("Admission", AdmissionSchema);
export default Admission;