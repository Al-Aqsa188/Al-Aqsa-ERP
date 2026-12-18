import { Schema, model, models } from "mongoose";
export interface ITransportRoute {
  routeNo: string; name: string; driver: string; vehicleNo: string;
  capacity: number; students: number; branchId: string;
  status: "ACTIVE" | "MAINTENANCE";
}
const S = new Schema<ITransportRoute>({
  routeNo: { type: String, required: true, unique: true },
  name: { type: String, required: true }, driver: { type: String, required: true },
  vehicleNo: { type: String, required: true },
  capacity: { type: Number, required: true },
  students: { type: Number, default: 0 },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  status: { type: String, enum: ["ACTIVE", "MAINTENANCE"], default: "ACTIVE" },
}, { timestamps: true });
export default models.TransportRoute || model<ITransportRoute>("TransportRoute", S);