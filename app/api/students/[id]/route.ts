import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Student from "@/lib/models/Student";
import Branch from "@/lib/models/Branch";
import Class from "@/lib/models/Class";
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

/* ============ GET /api/students/[id] ============ */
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

    const student = await Student.findById(id)
      .populate({ path: "branchId", model: Branch, select: "name code city" })
      .populate({ path: "classId", model: Class, select: "name section" })
      .lean();

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json({ data: student });
  } catch (error: any) {
    console.error("[GET /api/students/[id]]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

/* ============ PUT /api/students/[id] ============ */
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

    const student = await Student.findById(id);
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (body.phone !== undefined && String(body.phone).trim()) {
      const normalized = normalizePakistanPhone(String(body.phone));
      if (!normalized) {
        return NextResponse.json(
          { error: "Invalid phone number" },
          { status: 400 }
        );
      }
      student.phone = normalized;
    }

    if (body.guardianPhone !== undefined) {
      if (String(body.guardianPhone).trim()) {
        const normalized = normalizePakistanPhone(String(body.guardianPhone));
        if (!normalized) {
          return NextResponse.json(
            { error: "Invalid guardian phone number" },
            { status: 400 }
          );
        }
        student.guardianPhone = normalized;
      } else {
        student.guardianPhone = undefined;
      }
    }

    const stringFields = ["name", "fatherName", "address", "section", "rollNo"];
    for (const key of stringFields) {
      if (body[key] !== undefined) {
        (student as any)[key] = String(body[key]).trim();
      }
    }

    if (body.classId !== undefined) {
      student.classId = body.classId || null;
    }

    await student.save();
    return NextResponse.json({ data: student, message: "Student updated" });
  } catch (error: any) {
    console.error("[PUT /api/students/[id]]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

/* ============ DELETE ============ */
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

    const student = await Student.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    await Branch.findByIdAndUpdate(student.branchId, {
      $inc: { students: -1 },
    });

    return NextResponse.json({
      message: "Student deleted",
      data: student,
    });
  } catch (error: any) {
    console.error("[DELETE /api/students/[id]]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}