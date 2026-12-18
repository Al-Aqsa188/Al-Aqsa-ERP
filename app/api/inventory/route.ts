import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import InventoryItem from "@/lib/models/InventoryItem";
import Branch from "@/lib/models/Branch";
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
  const data = await InventoryItem.find({}).populate({ path: "branchId", model: Branch, select: "name" }).lean();
  return NextResponse.json({ data });
}
export async function POST(req: NextRequest) {
  const a = await auth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const b = await req.json();
  if (!b.code || !b.name || !b.category || !b.branchId) return NextResponse.json({ error: "Required" }, { status: 400 });
  await connectDB();
  const it = await InventoryItem.create({ code: b.code.toUpperCase(), name: b.name, category: b.category, branchId: b.branchId, quantity: Number(b.quantity) || 0, unit: b.unit || "pcs" });
  return NextResponse.json({ data: it, message: "Added" }, { status: 201 });
}