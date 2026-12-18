import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Class from "@/lib/models/Class";
import Branch from "@/lib/models/Branch";
import Teacher from "@/lib/models/Teacher";
import Student from "@/lib/models/Student";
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
    const branchId = sp.get("branchId") || "";

    const query: any = {};
    if (branchId && branchId !== "All") query.branchId = branchId;

    const classes = await Class.find(query)
      .populate({ path: "branchId", model: Branch, select: "name code" })
      .populate({ path: "teacherId", model: Teacher, select: "name" })
      .sort({ name: 1, section: 1 })
      .lean();

    // Count students per class
    const classIds = classes.map((c) => c._id);
    const counts = await Student.aggregate([
      { $match: { classId: { $in: classIds }, isActive: true } },
      { $group: { _id: "$classId", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    const data = classes.map((c) => ({ ...c, studentCount: countMap[String(c._id)] || 0 }));

    return NextResponse.json({ data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { name, section, branchId, teacherId } = body;

    if (!name || !section || !branchId) {
      return NextResponse.json({ error: "name, section, branchId required" }, { status: 400 });
    }

    await connectDB();

    const existing = await Class.findOne({ name, section, branchId });
    if (existing) return NextResponse.json({ error: "Class already exists" }, { status: 409 });

    const cls = await Class.create({
      name: String(name).trim(),
      section: String(section).trim().toUpperCase(),
      branchId,
      teacherId: teacherId || null,
    });

    return NextResponse.json({ data: cls, message: "Class created" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}