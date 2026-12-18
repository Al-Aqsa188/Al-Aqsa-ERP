import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Challan from "@/lib/models/Challan";
import { verifyToken } from "@/lib/auth";

async function auth(req: NextRequest, roles?: string[]) {
  const t = req.cookies.get("auth-token")?.value;
  if (!t) return { error: "Unauthorized", status: 401 } as const;
  const u = await verifyToken(t);
  if (!u) return { error: "Invalid", status: 401 } as const;
  if (roles && !roles.includes(u.role)) return { error: "Forbidden", status: 403 } as const;
  return { user: u } as const;
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const a = await auth(req, ["SUPER_ADMIN", "ACCOUNTANT"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const { id } = await params; const b = await req.json();
  await connectDB();
  const ch = await Challan.findByIdAndUpdate(id, { status: b.status }, { new: true });
  return NextResponse.json({ data: ch });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const a = await auth(req, ["SUPER_ADMIN"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const { id } = await params;
  await connectDB();
  await Challan.findByIdAndDelete(id);
  return NextResponse.json({ message: "Deleted" });
}