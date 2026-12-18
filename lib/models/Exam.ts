import { Schema, model, models } from "mongoose";

export interface IExam {
  examNo: string;
  title: string;
  term: string;
  branchId: string;
  startDate: Date;
  endDate: Date;
  totalStudents: number;
  status: "UPCOMING" | "ONGOING" | "COMPLETED";
  createdAt?: Date;
  updatedAt?: Date;
}

const ExamSchema = new Schema<IExam>(
  {
    examNo: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    term: { type: String, required: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalStudents: { type: Number, default: 0 },
    status: { type: String, enum: ["UPCOMING", "ONGOING", "COMPLETED"], default: "UPCOMING" },
  },
  { timestamps: true }
);

const Exam = models.Exam || model<IExam>("Exam", ExamSchema);
export default Exam;