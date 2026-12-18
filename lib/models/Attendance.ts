import { Schema, model, models } from "mongoose";

export interface IAttendance {
  studentId: string;
  date: Date;
  status: "PRESENT" | "ABSENT" | "LATE";
  classId?: string | null;
  branchId: string;
  markedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["PRESENT", "ABSENT", "LATE"], required: true },
    classId: { type: Schema.Types.ObjectId, ref: "Class", default: null },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    markedBy: { type: String },
  },
  { timestamps: true }
);

AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

const Attendance = models.Attendance || model<IAttendance>("Attendance", AttendanceSchema);
export default Attendance;