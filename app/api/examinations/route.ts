import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Exam from "@/lib/models/Exam";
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
    const status = sp.get("status") || "";

    const query: any = {};
    if (search) query.$or = [
      { title: { $regex: search, $options: "i" } },
      { examNo: { $regex: search, $options: "i" } },
    ];
    if (status && status !== "All") query.status = status.toUpperCase();

    const exams = await Exam.find(query)
      .populate({ path: "branchId", model: Branch, select: "name" })
      .sort({ startDate: -1 })
      .lean();

    return NextResponse.json({ data: exams });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { title, term, branchId, startDate, endDate } = body;

    if (!title || !term || !branchId || !startDate || !endDate) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    await connectDB();
    const branch = await Branch.findById(branchId);
    if (!branch) return NextResponse.json({ error: "Branch not found" }, { status: 404 });

    const examNo = `EX-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;

    const exam = await Exam.create({
      examNo,
      title: String(title).trim(),
      term: String(term).trim(),
      branchId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      totalStudents: branch.students || 0,
    });

    return NextResponse.json({ data: exam, message: "Exam created" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}