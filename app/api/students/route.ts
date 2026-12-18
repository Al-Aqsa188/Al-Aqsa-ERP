import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Student from "@/lib/models/Student";
import Branch from "@/lib/models/Branch";
import Class from "@/lib/models/Class";
import { withAuth, getPagination } from "@/lib/api-handler";
import { normalizePakistanPhone } from "@/lib/phone";

/* ============ GET /api/students ============ */
export const GET = withAuth(async (req) => {
  await connectDB();

  const sp = req.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || "";
  const branchId = sp.get("branchId") || "";
  const { page, limit, skip } = getPagination(req);

  const query: any = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { rollNo: { $regex: search, $options: "i" } },
      { fatherName: { $regex: search, $options: "i" } },
    ];
  }
  if (branchId && branchId !== "All") {
    query.branchId = branchId;
  }

  const [students, total] = await Promise.all([
    Student.find(query)
      .populate({ path: "branchId", model: Branch, select: "name code city" })
      .populate({ path: "classId", model: Class, select: "name section" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Student.countDocuments(query),
  ]);

  return NextResponse.json({
    data: students,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

/* ============ POST /api/students ============ */
export const POST = withAuth(
  async (req) => {
    const body = await req.json();
    const { rollNo, name, fatherName, phone } = body;

    if (!rollNo || !name || !fatherName || !phone) {
      return NextResponse.json(
        { error: "Required: rollNo, name, fatherName, phone" },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePakistanPhone(String(phone));
    if (!normalizedPhone) {
      return NextResponse.json(
        {
          error:
            "Invalid phone. Use format: 0300-1234567, 03001234567, +923001234567",
        },
        { status: 400 }
      );
    }

    let normalizedGuardian: string | null = null;
    if (body.guardianPhone && String(body.guardianPhone).trim()) {
      normalizedGuardian = normalizePakistanPhone(String(body.guardianPhone));
      if (!normalizedGuardian) {
        return NextResponse.json(
          { error: "Invalid guardian phone number" },
          { status: 400 }
        );
      }
    }

    await connectDB();

    /* ---- Resolve branch: by ID, by name (existing), or create new ---- */
    let branchId = body.branchId;
    let branchDoc = null;

    if (branchId) {
      branchDoc = await Branch.findById(branchId);
      if (!branchDoc) {
        return NextResponse.json({ error: "Branch not found" }, { status: 404 });
      }
    } else if (body.branchName && String(body.branchName).trim()) {
      const branchName = String(body.branchName).trim();

      // Try to find by exact name (case-insensitive)
      branchDoc = await Branch.findOne({
        name: { $regex: `^${branchName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        isActive: true,
      });

      // If not found → create new branch
      if (!branchDoc) {
        const code = body.branchCode
          ? String(body.branchCode).toUpperCase().trim()
          : `BR-${Date.now().toString().slice(-4)}`;

        // Ensure code is unique
        let finalCode = code;
        let attempt = 1;
        while (await Branch.findOne({ code: finalCode })) {
          finalCode = `${code}-${attempt++}`;
          if (attempt > 10) break;
        }

        branchDoc = await Branch.create({
          code: finalCode,
          name: branchName,
          city: body.branchCity?.trim() || "Lahore",
          address: body.branchAddress?.trim() || "To be updated",
          phone: body.branchPhone?.trim() || "042-00000000",
          email: `${finalCode.toLowerCase()}@alaqsa.edu.pk`,
          principal: body.branchPrincipal?.trim() || "To be assigned",
        });
      }

      branchId = branchDoc._id;
    } else {
      return NextResponse.json(
        { error: "Branch required (select existing or type new name)" },
        { status: 400 }
      );
    }

    /* ---- Check duplicate rollNo ---- */
    const rollNoClean = String(rollNo).toUpperCase().trim();
    const existing = await Student.findOne({ rollNo: rollNoClean });
    if (existing) {
      return NextResponse.json(
        { error: "Student with this roll number already exists" },
        { status: 409 }
      );
    }

    /* ---- Create student ---- */
    const student = await Student.create({
      rollNo: rollNoClean,
      name: String(name).trim(),
      fatherName: String(fatherName).trim(),
      phone: normalizedPhone,
      guardianPhone: normalizedGuardian || undefined,
      address: body.address ? String(body.address).trim() : undefined,
      branchId,
      classId: body.classId || null,
      section: body.section || "A",
    });

    await Branch.findByIdAndUpdate(branchId, { $inc: { students: 1 } });

    return NextResponse.json(
      { data: student, message: "Student added" },
      { status: 201 }
    );
  },
  ["SUPER_ADMIN", "BRANCH_ADMIN"]
);