import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Book from "@/lib/models/Book";
import { verifyToken } from "@/lib/auth";
async function auth(req: NextRequest, roles?: string[]) {
  const t = req.cookies.get("auth-token")?.value;
  if (!t) return { error: "Unauthorized", status: 401 } as const;
  const u = await verifyToken(t);
  if (!u) return { error: "Invalid", status: 401 } as const;
  if (roles && !roles.includes(u.role)) return { error: "Forbidden", status: 403 } as const;
  return { user: u } as const;
}
export async function GET(req: NextRequest) {
  const a = await auth(req);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  await connectDB();
  const data = await Book.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ data });
}
export async function POST(req: NextRequest) {
  const a = await auth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const b = await req.json();
  if (!b.isbn || !b.title || !b.author) return NextResponse.json({ error: "Required" }, { status: 400 });
  await connectDB();
  const book = await Book.create({ isbn: b.isbn, title: b.title, author: b.author, category: b.category || "General", copies: Number(b.copies) || 1, available: Number(b.available) || Number(b.copies) || 1 });
  return NextResponse.json({ data: book, message: "Added" }, { status: 201 });
}