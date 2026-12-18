import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Teacher from "@/lib/models/Teacher";
import Branch from "@/lib/models/Branch";
import { withAuth, getPagination } from "@/lib/api-handler";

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
      { empId: { $regex: search, $options: "i" } },
      { subject: { $regex: search, $options: "i" } },
    ];
  }
  if (branchId && branchId !== "All") {
    query.branchId = branchId;
  }

  const [teachers, total] = await Promise.all([
    Teacher.find(query)
      .populate("branchId", "name code city")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Teacher.countDocuments(query),
  ]);

  return NextResponse.json({
    data: teachers,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const POST = withAuth(
  async (req) => {
    const body = await req.json();
    const { empId, name, email, phone, subject, qualification, experience, branchId } = body;

    if (!empId || !name || !email || !phone || !subject || !qualification || !experience || !branchId) {
      return NextResponse.json(
        { error: "All fields required" },
        { status: 400 }
      );
    }

    await connectDB();

    const exists = await Teacher.findOne({ $or: [{ empId }, { email }] });
    if (exists) {
      return NextResponse.json(
        { error: "Teacher with this ID or email already exists" },
        { status: 409 }
      );
    }

    const branch = await Branch.findById(branchId);
    if (!branch) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }

    const teacher = await Teacher.create({
      empId: empId.toUpperCase().trim(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      qualification: qualification.trim(),
      experience: experience.trim(),
      branchId,
      attendance: 0,
      status: "Active",
    });

    await Branch.findByIdAndUpdate(branchId, { $inc: { teachers: 1 } });

    return NextResponse.json({ data: teacher, message: "Teacher added" }, { status: 201 });
  },
  ["SUPER_ADMIN", "BRANCH_ADMIN"]
);