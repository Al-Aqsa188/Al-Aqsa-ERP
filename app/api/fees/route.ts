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

/* ============ GET /api/fees ============ */
export async function GET(req: NextRequest) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    await connectDB();

    const sp = req.nextUrl.searchParams;
    const search = sp.get("search")?.trim() || "";
    const status = sp.get("status") || "";
    const studentId = sp.get("studentId") || "";
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const limit = Math.min(200, Math.max(1, parseInt(sp.get("limit") || "20", 10)));
    const skip = (page - 1) * limit;

    const query: any = {};

    if (status && status !== "All") query.status = status.toUpperCase();
    if (studentId && studentId !== "All") query.studentId = studentId;

    if (search) {
      const matchingStudents = await Student.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { rollNo: { $regex: search, $options: "i" } },
        ],
      }).select("_id").lean();

      if (matchingStudents.length === 0) {
        return NextResponse.json({
          data: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        });
      }
      query.studentId = { $in: matchingStudents.map((s) => s._id) };
    }

    const [fees, total] = await Promise.all([
      Fee.find(query)
        .populate({
          path: "studentId",
          model: Student,
          select: "name rollNo fatherName branchId classId",
          populate: [
            { path: "branchId", model: Branch, select: "name" },
            { path: "classId", model: Class, select: "name section" },
          ],
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Fee.countDocuments(query),
    ]);

    return NextResponse.json({
      data: fees,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    console.error("[GET /api/fees]", error);
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

/* ============ POST /api/fees ============ */
export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "ACCOUNTANT", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { studentId, month, amount, status = "PENDING", method } = body;

    if (!studentId || !month || !amount) {
      return NextResponse.json({ error: "studentId, month, amount required" }, { status: 400 });
    }

    await connectDB();

    const student = await Student.findById(studentId);
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const fee = await Fee.create({
      studentId,
      month: String(month).trim(),
      amount: Number(amount),
      status,
      method: method || undefined,
      paidAt: status === "PAID" ? new Date() : null,
    });

    return NextResponse.json({ data: fee, message: "Fee created" }, { status: 201 });
  } catch (error: any) {
    console.error("[POST /api/fees]", error);
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}