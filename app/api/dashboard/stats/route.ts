import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Student from "@/lib/models/Student";
import Teacher from "@/lib/models/Teacher";
import Branch from "@/lib/models/Branch";
import Fee from "@/lib/models/Fee";
import { verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    await connectDB();

    const [students, teachers, branches, feeStats] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Teacher.countDocuments({ isActive: true }),
      Branch.countDocuments({ isActive: true }),
      Fee.aggregate([
        { $group: { _id: "$status", total: { $sum: "$amount" } } },
      ]),
    ]);

    let paid = 0, pending = 0, overdue = 0;
    feeStats.forEach((f) => {
      if (f._id === "PAID") paid = f.total;
      else if (f._id === "PENDING") pending = f.total;
      else if (f._id === "OVERDUE") overdue = f.total;
    });

    return NextResponse.json({
      data: {
        students,
        teachers,
        branches,
        totalCollected: paid,
        totalPending: pending + overdue,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}