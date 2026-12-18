import { Schema, model, models } from "mongoose";

export type FeeStatus = "PAID" | "PENDING" | "OVERDUE";

export interface IFee {
  _id?: string;
  studentId: string;
  month: string;
  amount: number;
  status: FeeStatus;
  method?: string;
  paidAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const FeeSchema = new Schema<IFee>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    month: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["PAID", "PENDING", "OVERDUE"], default: "PENDING" },
    method: { type: String },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Fee = models.Fee || model<IFee>("Fee", FeeSchema);

export default Fee;