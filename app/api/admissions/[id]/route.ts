import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admission from "@/lib/models/Admission";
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

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await params;
    const body = await req.json();
    await connectDB();

    const admission = await Admission.findById(id);
    if (!admission) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (body.status) admission.status = body.status;
    if (body.notes !== undefined) admission.notes = body.notes;
    if (body.classApplied) admission.classApplied = String(body.classApplied).trim();

    await admission.save();
    return NextResponse.json({ data: admission, message: "Updated" });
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
    const a = await Admission.findByIdAndDelete(id);
    if (!a) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}