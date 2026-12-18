import { Schema, model, models } from "mongoose";
export interface ITimetable { branchId: string; classId: string; day: string; time: string; subject: string; }
const S = new Schema<ITimetable>({
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  classId: { type: Schema.Types.ObjectId, ref: "Class", required: true },
  day: { type: String, required: true },
  time: { type: String, required: true },
  subject: { type: String, required: true },
}, { timestamps: true });
export default models.Timetable || model<ITimetable>("Timetable", S);