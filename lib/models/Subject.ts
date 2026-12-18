import { Schema, model, models } from "mongoose";
export interface ISubject { code: string; name: string; classes: string; teacher: string; branchId: string; type: "CORE" | "ELECTIVE"; }
const S = new Schema<ISubject>({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  classes: { type: String, required: true },
  teacher: { type: String, required: true },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  type: { type: String, enum: ["CORE", "ELECTIVE"], default: "CORE" },
}, { timestamps: true });
export default models.Subject || model<ISubject>("Subject", S);