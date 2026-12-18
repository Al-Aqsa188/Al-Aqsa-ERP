import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Fee from "@/lib/models/Fee";
import { verifyToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    await connectDB();

    const result = await Fee.aggregate([
      {
        $group: {
          _id: "$status",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    let paid = { count: 0, total: 0 };
    let pending = { count: 0, total: 0 };
    let overdue = { count: 0, total: 0 };

    result.forEach((r) => {
      if (r._id === "PAID") paid = { count: r.count, total: r.total };
      else if (r._id === "PENDING") pending = { count: r.count, total: r.total };
      else if (r._id === "OVERDUE") overdue = { count: r.count, total: r.total };
    });

    return NextResponse.json({
      data: {
        paid,
        pending,
        overdue,
        totalCollected: paid.total,
        totalPending: pending.total + overdue.total,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}