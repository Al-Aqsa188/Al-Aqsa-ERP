import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Class from "@/lib/models/Class";
import { verifyToken } from "@/lib/auth";

async function checkAuth(req: NextRequest, allowedRoles?: string[]) {
  const token = req.cookies.get("auth-token")?.value;
  if (!token) return { error: "Unauthorized", status: 401 } as const;
  const user = await verifyToken(token);
  if (!user) return { error: "Invalid token", status: 401 } as const;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { error: "Insufficient permissions", status: 403 } as const;
  }
  return { user } as const;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await params;
    await connectDB();
    const cls = await Class.findById(id).lean();
    if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ data: cls });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await params;
    const body = await req.json();
    await connectDB();
    const cls = await Class.findById(id);
    if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (body.name !== undefined) cls.name = String(body.name).trim();
    if (body.section !== undefined) cls.section = String(body.section).trim();
    if (body.teacherId !== undefined) cls.teacherId = body.teacherId || null;
    await cls.save();
    return NextResponse.json({ data: cls, message: "Updated" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const { id } = await params;
    await connectDB();
    const cls = await Class.findByIdAndDelete(id);
    if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}