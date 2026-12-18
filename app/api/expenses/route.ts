import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Expense from "@/lib/models/Expense";
import Branch from "@/lib/models/Branch";
import { verifyToken } from "@/lib/auth";

async function auth(req: NextRequest, roles?: string[]) {
  const t = req.cookies.get("auth-token")?.value;
  if (!t) return { error: "Unauthorized", status: 401 } as const;
  const u = await verifyToken(t);
  if (!u) return { error: "Invalid token", status: 401 } as const;
  if (roles && !roles.includes(u.role)) return { error: "Forbidden", status: 403 } as const;
  return { user: u } as const;
}

export async function GET(req: NextRequest) {
  try {
    const a = await auth(req);
    if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const search = sp.get("search")?.trim() || "";
    const status = sp.get("status") || "";
    const q: any = {};
    if (search) q.$or = [{ description: { $regex: search, $options: "i" } }, { category: { $regex: search, $options: "i" } }];
    if (status && status !== "All") q.status = status.toUpperCase();
    const data = await Expense.find(q).populate({ path: "branchId", model: Branch, select: "name" }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ data });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try {
    const a = await auth(req, ["SUPER_ADMIN", "ACCOUNTANT", "BRANCH_ADMIN"]);
    if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
    const b = await req.json();
    if (!b.category || !b.description || !b.branchId || !b.amount) return NextResponse.json({ error: "All fields required" }, { status: 400 });
    await connectDB();
    const voucherNo = `EXP-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const ex = await Expense.create({ voucherNo, category: b.category, description: b.description, branchId: b.branchId, amount: Number(b.amount) });
    return NextResponse.json({ data: ex, message: "Expense added" }, { status: 201 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}