import { Schema, model, models } from "mongoose";
export interface INotification {
  title: string; message: string; target: string;
  type: "INFO" | "ALERT" | "REMINDER";
  sentBy: string; status: "SENT" | "SCHEDULED" | "DRAFT";
  sentAt?: Date;
}
const S = new Schema<INotification>({
  title: { type: String, required: true },
  message: { type: String, required: true },
  target: { type: String, required: true },
  type: { type: String, enum: ["INFO", "ALERT", "REMINDER"], default: "INFO" },
  sentBy: { type: String, required: true },
  status: { type: String, enum: ["SENT", "SCHEDULED", "DRAFT"], default: "SENT" },
  sentAt: { type: Date },
}, { timestamps: true });
export default models.Notification || model<INotification>("Notification", S);