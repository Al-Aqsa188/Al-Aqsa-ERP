import { Schema, model, models } from "mongoose";
export interface IIslamicCourse { name: string; level: string; teacher: string; branchId: string; students: number; status: "ACTIVE" | "COMPLETED"; }
const S = new Schema<IIslamicCourse>({
  name: { type: String, required: true }, level: { type: String, required: true },
  teacher: { type: String, required: true },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  students: { type: Number, default: 0 },
  status: { type: String, enum: ["ACTIVE", "COMPLETED"], default: "ACTIVE" },
}, { timestamps: true });
export default models.IslamicCourse || model<IIslamicCourse>("IslamicCourse", S);