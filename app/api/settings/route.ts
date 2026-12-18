import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Setting from "@/lib/models/Setting";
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

/* ============ GET /api/settings ============ */
export async function GET(req: NextRequest) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await connectDB();

    let settings = await Setting.findOne({ key: "global" }).lean();
    if (!settings) {
      const created = await Setting.create({ key: "global" });
      settings = created.toObject();
    }

    return NextResponse.json({ data: settings });
  } catch (error: any) {
    console.error("[GET /api/settings]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

/* ============ PUT /api/settings ============ */
export async function PUT(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    await connectDB();

    const allowed = [
      "schoolName", "networkName", "phone", "email", "address",
      "academicSession", "sessionStart", "sessionEnd", "gradingSystem",
      "feeStructure", "notifications",
    ];

    const update: any = {};
    for (const key of allowed) {
      if (body[key] !== undefined) update[key] = body[key];
    }

    const settings = await Setting.findOneAndUpdate(
      { key: "global" },
      { $set: update },
      { new: true, upsert: true }
    ).lean();

    return NextResponse.json({ data: settings, message: "Settings saved" });
  } catch (error: any) {
    console.error("[PUT /api/settings]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}