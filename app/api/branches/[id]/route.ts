import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Branch from "@/lib/models/Branch";
import { withAuth } from "@/lib/api-handler";

/* ============ GET /api/branches/[id] ============ */
export const GET = withAuth(async (req, { params }) => {
  await connectDB();
  const branch = await Branch.findById(params.id).lean();
  if (!branch) {
    return NextResponse.json({ error: "Branch not found" }, { status: 404 });
  }
  return NextResponse.json({ data: branch });
});

/* ============ PUT /api/branches/[id] ============ */
export const PUT = withAuth(
  async (req, { params }) => {
    const body = await req.json();
    await connectDB();

    const branch = await Branch.findById(params.id);
    if (!branch) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }

    const updatable = ["name", "city", "address", "phone", "email", "principal"];
    for (const key of updatable) {
      if (body[key] !== undefined) {
        (branch as any)[key] = typeof body[key] === "string" ? body[key].trim() : body[key];
      }
    }

    await branch.save();
    return NextResponse.json({ data: branch, message: "Branch updated" });
  },
  ["SUPER_ADMIN", "BRANCH_ADMIN"]
);

/* ============ DELETE /api/branches/[id] (soft delete) ============ */
export const DELETE = withAuth(
  async (req, { params }) => {
    await connectDB();

    const branch = await Branch.findByIdAndUpdate(
      params.id,
      { isActive: false },
      { new: true }
    );

    if (!branch) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Branch deleted (soft)", data: branch });
  },
  ["SUPER_ADMIN"]
);