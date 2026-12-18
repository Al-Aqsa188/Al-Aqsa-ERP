import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Attendance from "@/lib/models/Attendance";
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

export async function GET(req: NextRequest) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    await connectDB();
    const sp = req.nextUrl.searchParams;
    const date = sp.get("date") || new Date().toISOString().split("T")[0];
    const branchId = sp.get("branchId") || "";
    const classId = sp.get("classId") || "";

    const query: any = {};
    if (branchId && branchId !== "All") query.branchId = branchId;
    if (classId && classId !== "All") query.classId = classId;

    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end = new Date(date); end.setHours(23, 59, 59, 999);
    query.date = { $gte: start, $lte: end };

    const records = await Attendance.find(query)
      .populate({ path: "studentId", model: Student, select: "name rollNo" })
      .populate({ path: "branchId", model: Branch, select: "name" })
      .populate({ path: "classId", model: Class, select: "name section" })
      .lean();

    return NextResponse.json({ data: records });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN", "TEACHER"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { records } = body; // array of { studentId, date, status, branchId, classId }

    if (!Array.isArray(records) || records.length === 0) {
      return NextResponse.json({ error: "records array required" }, { status: 400 });
    }

    await connectDB();

    const ops = records.map((r: any) => ({
      updateOne: {
        filter: {
          studentId: r.studentId,
          date: { $gte: new Date(new Date(r.date).setHours(0, 0, 0, 0)), $lte: new Date(new Date(r.date).setHours(23, 59, 59, 999)) },
        },
        update: {
          $set: {
            studentId: r.studentId,
            date: new Date(r.date),
            status: r.status,
            branchId: r.branchId,
            classId: r.classId || null,
            markedBy: auth.user.userId,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);

    return NextResponse.json({ message: `${records.length} attendance records saved` }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}