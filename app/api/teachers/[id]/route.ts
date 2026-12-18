import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Teacher from "@/lib/models/Teacher";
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

/* ============ GET /api/teachers/[id] ============ */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    await connectDB();

    const teacher = await Teacher.findById(id)
      .populate({ path: "branchId", model: Branch, select: "name code city" })
      .lean();

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }
    return NextResponse.json({ data: teacher });
  } catch (error: any) {
    console.error("[GET /api/teachers/[id]]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

/* ============ PUT /api/teachers/[id] ============ */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const body = await req.json();
    await connectDB();

    const teacher = await Teacher.findById(id);
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const updatable = [
      "name", "email", "phone", "subject", "qualification",
      "experience", "attendance", "status",
    ];
    for (const key of updatable) {
      if (body[key] !== undefined) {
        (teacher as any)[key] =
          typeof body[key] === "string" ? body[key].trim() : body[key];
      }
    }

    await teacher.save();
    return NextResponse.json({ data: teacher, message: "Teacher updated" });
  } catch (error: any) {
    console.error("[PUT /api/teachers/[id]]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

/* ============ DELETE /api/teachers/[id] (soft) ============ */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    await connectDB();

    const teacher = await Teacher.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    await Branch.findByIdAndUpdate(teacher.branchId, {
      $inc: { teachers: -1 },
    });

    return NextResponse.json({
      message: "Teacher deleted",
      data: teacher,
    });
  } catch (error: any) {
    console.error("[DELETE /api/teachers/[id]]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}