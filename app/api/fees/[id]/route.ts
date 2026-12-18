import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Fee from "@/lib/models/Fee";
import Student from "@/lib/models/Student";
import Branch from "@/lib/models/Branch";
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

    const fee = await Fee.findById(id)
      .populate({
        path: "studentId",
        model: Student,
        select: "name rollNo fatherName phone branchId classId",
        populate: [
          { path: "branchId", model: Branch, select: "name code" },
          { path: "classId", model: Class, select: "name section" },
        ],
      })
      .lean();

    if (!fee) return NextResponse.json({ error: "Fee not found" }, { status: 404 });
    return NextResponse.json({ data: fee });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "ACCOUNTANT", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const { id } = await params;
    const body = await req.json();
    await connectDB();

    const fee = await Fee.findById(id);
    if (!fee) return NextResponse.json({ error: "Fee not found" }, { status: 404 });

    if (body.month !== undefined) fee.month = String(body.month).trim();
    if (body.amount !== undefined) fee.amount = Number(body.amount);
    if (body.status !== undefined) {
      fee.status = body.status;
      if (body.status === "PAID") fee.paidAt = fee.paidAt || new Date();
    }
    if (body.method !== undefined) fee.method = body.method;

    await fee.save();
    return NextResponse.json({ data: fee, message: "Fee updated" });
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

    const fee = await Fee.findByIdAndDelete(id);
    if (!fee) return NextResponse.json({ error: "Fee not found" }, { status: 404 });
    return NextResponse.json({ message: "Fee deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}