import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Branch from "@/lib/models/Branch";
import { withAuth, getPagination } from "@/lib/api-handler";

/* ============ GET /api/branches ============ */
export const GET = withAuth(async (req) => {
  await connectDB();

  const sp = req.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || "";
  const city = sp.get("city") || "";
  const { page, limit, skip } = getPagination(req);

  const query: any = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { code: { $regex: search, $options: "i" } },
    ];
  }
  if (city && city !== "All") {
    query.city = city;
  }

  const [branches, total] = await Promise.all([
    Branch.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Branch.countDocuments(query),
  ]);

  return NextResponse.json({
    data: branches,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

/* ============ POST /api/branches ============ */
export const POST = withAuth(
  async (req) => {
    const body = await req.json();
    const { code, name, city, address, phone, email, principal } = body;

    if (!code || !name || !city || !address || !phone || !email || !principal) {
      return NextResponse.json(
        { error: "All fields are required: code, name, city, address, phone, email, principal" },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Branch.findOne({ code });
    if (existing) {
      return NextResponse.json(
        { error: "Branch with this code already exists" },
        { status: 409 }
      );
    }

    const branch = await Branch.create({
      code: code.toUpperCase().trim(),
      name: name.trim(),
      city: city.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email.toLowerCase().trim(),
      principal: principal.trim(),
      students: 0,
      teachers: 0,
      attendance: 0,
      feeRecovery: 0,
    });

    return NextResponse.json({ data: branch, message: "Branch created" }, { status: 201 });
  },
  ["SUPER_ADMIN", "BRANCH_ADMIN"]
);