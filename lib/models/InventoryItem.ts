import { Schema, model, models } from "mongoose";
export interface IInventoryItem { code: string; name: string; category: string; branchId: string; quantity: number; unit: string; }
const S = new Schema<IInventoryItem>({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true }, category: { type: String, required: true },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
  quantity: { type: Number, default: 0 }, unit: { type: String, default: "pcs" },
}, { timestamps: true });
export default models.InventoryItem || model<IInventoryItem>("InventoryItem", S);