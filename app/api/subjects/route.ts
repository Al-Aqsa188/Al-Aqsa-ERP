import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subject from "@/lib/models/Subject";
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
  const search = sp.get("search")?.trim() || "";
  const q: any = {};
  if (search) q.$or = [{ name: { $regex: search, $options: "i" } }, { code: { $regex: search, $options: "i" } }];
  const data = await Subject.find(q).populate({ path: "branchId", model: Branch, select: "name" }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const a = await auth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const b = await req.json();
  if (!b.code || !b.name || !b.classes || !b.teacher || !b.branchId) return NextResponse.json({ error: "All required" }, { status: 400 });
  await connectDB();
  const exists = await Subject.findOne({ code: b.code.toUpperCase() });
  if (exists) return NextResponse.json({ error: "Code exists" }, { status: 409 });
  const s = await Subject.create({ code: b.code.toUpperCase().trim(), name: b.name.trim(), classes: b.classes.trim(), teacher: b.teacher.trim(), branchId: b.branchId, type: b.type || "CORE" });
  return NextResponse.json({ data: s, message: "Subject added" }, { status: 201 });
}