import { Schema, model, models } from "mongoose";
export interface IChallan {
  challanNo: string; studentId: string; branchId: string; month: string;
  amount: number; dueDate: Date; status: "PAID" | "PENDING" | "OVERDUE";
}
const S = new Schema<IChallan>({
  challanNo: { type: String, required: true, unique: true },
  studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  month: { type: String, required: true },
  amount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ["PAID", "PENDING", "OVERDUE"], default: "PENDING" },
}, { timestamps: true });
export default models.Challan || model<IChallan>("Challan", S);