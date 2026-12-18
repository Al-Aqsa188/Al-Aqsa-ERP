import { Schema, model, models } from "mongoose";

export interface IPayment {
  receiptNo: string;
  studentId: string;
  branchId: string;
  amount: number;
  method: "Cash" | "Bank" | "Online";
  date: Date;
  status: "SUCCESS" | "PENDING" | "FAILED";
  feeId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    receiptNo: { type: String, required: true, unique: true },
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ["Cash", "Bank", "Online"], required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ["SUCCESS", "PENDING", "FAILED"], default: "SUCCESS" },
    feeId: { type: Schema.Types.ObjectId, ref: "Fee", default: null },
  },
  { timestamps: true }
);

const Payment = models.Payment || model<IPayment>("Payment", PaymentSchema);
export default Payment;