import { Schema, model, models } from "mongoose";

export interface ISetting {
  _id?: string;
  key: string;
  schoolName: string;
  networkName: string;
  phone: string;
  email: string;
  address: string;
  academicSession: string;
  sessionStart: string;
  sessionEnd: string;
  gradingSystem: string;
  feeStructure: {
    class1to5: number;
    class6to8: number;
    class9to10: number;
  };
  notifications: {
    feeReminders: boolean;
    attendanceAlerts: boolean;
    examSchedule: boolean;
    newAdmission: boolean;
    monthlyReports: boolean;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

const SettingSchema = new Schema<ISetting>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    schoolName: { type: String, default: "Al Aqsa Islamic Model School" },
    networkName: { type: String, default: "AIMS Network" },
    phone: { type: String, default: "042-35123456" },
    email: { type: String, default: "info@alaqsa.edu.pk" },
    address: { type: String, default: "Block A, Model Town, Lahore, Pakistan" },
    academicSession: { type: String, default: "2025-2026" },
    sessionStart: { type: String, default: "2026-04-01" },
    sessionEnd: { type: String, default: "2027-03-31" },
    gradingSystem: { type: String, default: "Percentage (0-100)" },
    feeStructure: {
      class1to5: { type: Number, default: 4500 },
      class6to8: { type: Number, default: 6000 },
      class9to10: { type: Number, default: 7500 },
    },
    notifications: {
      feeReminders: { type: Boolean, default: true },
      attendanceAlerts: { type: Boolean, default: true },
      examSchedule: { type: Boolean, default: true },
      newAdmission: { type: Boolean, default: true },
      monthlyReports: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const Setting = models.Setting || model<ISetting>("Setting", SettingSchema);

export default Setting;