import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Admission from "@/lib/models/Admission";
import Branch from "@/lib/models/Branch";
import { verifyToken } from "@/lib/auth";
import { normalizePakistanPhone } from "@/lib/phone";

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
      { name: { $regex: search, $options: "i" } },
      { appNo: { $regex: search, $options: "i" } },
      { fatherName: { $regex: search, $options: "i" } },
    ];
    if (status && status !== "All") query.status = status.toUpperCase();

    const admissions = await Admission.find(query)
      .populate({ path: "branchId", model: Branch, select: "name code" })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ data: admissions });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { name, fatherName, branchId, classApplied, phone } = body;

    if (!name || !fatherName || !branchId || !classApplied || !phone) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    const normalizedPhone = normalizePakistanPhone(String(phone));
    if (!normalizedPhone) return NextResponse.json({ error: "Invalid phone" }, { status: 400 });

    await connectDB();
    const branch = await Branch.findById(branchId);
    if (!branch) return NextResponse.json({ error: "Branch not found" }, { status: 404 });

    const appNo = `APP-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;

    const admission = await Admission.create({
      appNo,
      name: String(name).trim(),
      fatherName: String(fatherName).trim(),
      branchId,
      classApplied: String(classApplied).trim(),
      phone: normalizedPhone,
      address: body.address ? String(body.address).trim() : undefined,
    });

    return NextResponse.json({ data: admission, message: "Application submitted" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}