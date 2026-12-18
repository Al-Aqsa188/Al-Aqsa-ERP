import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Challan from "@/lib/models/Challan";
import Student from "@/lib/models/Student";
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
  const sp = req.nextUrl.searchParams;
  const status = sp.get("status") || "";
  const q: any = {};
  if (status && status !== "All") q.status = status.toUpperCase();
  const data = await Challan.find(q)
    .populate({ path: "studentId", model: Student, select: "name rollNo" })
    .populate({ path: "branchId", model: Branch, select: "name" })
    .sort({ createdAt: -1 }).lean();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const a = await auth(req, ["SUPER_ADMIN", "ACCOUNTANT", "BRANCH_ADMIN"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const b = await req.json();
  if (!b.studentId || !b.month || !b.amount || !b.dueDate) return NextResponse.json({ error: "All required" }, { status: 400 });
  await connectDB();
  const st = await Student.findById(b.studentId);
  if (!st) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  const challanNo = `CH-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  const ch = await Challan.create({ challanNo, studentId: b.studentId, branchId: st.branchId, month: b.month, amount: Number(b.amount), dueDate: new Date(b.dueDate) });
  return NextResponse.json({ data: ch, message: "Challan created" }, { status: 201 });
}