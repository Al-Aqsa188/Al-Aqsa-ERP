import { Schema, model, models } from "mongoose";
export interface IExpense {
  voucherNo: string; category: string; description: string; branchId: string;
  amount: number; date: Date; status: "APPROVED" | "PENDING" | "REJECTED";
}
const S = new Schema<IExpense>({
  voucherNo: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ["APPROVED", "PENDING", "REJECTED"], default: "PENDING" },
}, { timestamps: true });
export default models.Expense || model<IExpense>("Expense", S);