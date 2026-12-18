import { Schema, model, models } from "mongoose";

export interface IClass {
  _id?: string;
  name: string;
  section: string;
  branchId: string;
  teacherId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const ClassSchema = new Schema<IClass>(
  {
    name: { type: String, required: true },
    section: { type: String, required: true, default: "A" },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", default: null },
  },
  { timestamps: true }
);

ClassSchema.index({ name: 1, section: 1, branchId: 1 }, { unique: true });

const Class = models.Class || model<IClass>("Class", ClassSchema);

export default Class;