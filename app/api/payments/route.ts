import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Payment from "@/lib/models/Payment";
import Student from "@/lib/models/Student";
import Branch from "@/lib/models/Branch";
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

export async function GET(req: NextRequest) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    await connectDB();
    const sp = req.nextUrl.searchParams;
    const search = sp.get("search")?.trim() || "";
    const method = sp.get("method") || "";

    const query: any = {};
    if (method && method !== "All") query.method = method;

    if (search) {
      const matchingStudents = await Student.find({
        $or: [{ name: { $regex: search, $options: "i" } }, { rollNo: { $regex: search, $options: "i" } }],
      }).select("_id").lean();
      if (matchingStudents.length === 0) return NextResponse.json({ data: [] });
      query.studentId = { $in: matchingStudents.map((s) => s._id) };
    }

    const payments = await Payment.find(query)
      .populate({ path: "studentId", model: Student, select: "name rollNo" })
      .populate({ path: "branchId", model: Branch, select: "name" })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ data: payments });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "ACCOUNTANT", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { studentId, branchId, amount, method = "Cash", status = "SUCCESS" } = body;

    if (!studentId || !branchId || !amount) {
      return NextResponse.json({ error: "studentId, branchId, amount required" }, { status: 400 });
    }

    await connectDB();
    const student = await Student.findById(studentId);
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const receiptNo = `PAY-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;

    const payment = await Payment.create({
      receiptNo,
      studentId,
      branchId,
      amount: Number(amount),
      method,
      status,
    });

    return NextResponse.json({ data: payment, message: "Payment recorded" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}