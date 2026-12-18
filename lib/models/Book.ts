import { Schema, model, models } from "mongoose";
export interface IBook { isbn: string; title: string; author: string; category: string; copies: number; available: number; }
const S = new Schema<IBook>({
  isbn: { type: String, required: true, unique: true },
  title: { type: String, required: true }, author: { type: String, required: true },
  category: { type: String, required: true },
  copies: { type: Number, default: 0 }, available: { type: Number, default: 0 },
}, { timestamps: true });
export default models.Book || model<IBook>("Book", S);