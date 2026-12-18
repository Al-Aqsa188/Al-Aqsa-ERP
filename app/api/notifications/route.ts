import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Notification from "@/lib/models/Notification";
import { verifyToken } from "@/lib/auth";

async function auth(req: NextRequest, roles?: string[]) {
  const t = req.cookies.get("auth-token")?.value;
  if (!t) return { error: "Unauthorized", status: 401 } as const;
  const u = await verifyToken(t);
  if (!u) return { error: "Invalid", status: 401 } as const;
  if (roles && !roles.includes(u.role)) return { error: "Forbidden", status: 403 } as const;
  return { user: u } as const;
}

export async function GET(req: NextRequest) {
  const a = await auth(req);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  await connectDB();
  const sp = req.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || "";
  const status = sp.get("status") || "";
  const q: any = {};
  if (search) q.$or = [{ title: { $regex: search, $options: "i" } }, { message: { $regex: search, $options: "i" } }];
  if (status && status !== "All") q.status = status.toUpperCase();
  const data = await Notification.find(q).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const a = await auth(req, ["SUPER_ADMIN", "BRANCH_ADMIN"]);
  if ("error" in a) return NextResponse.json({ error: a.error }, { status: a.status });
  const b = await req.json();
  if (!b.title || !b.message) return NextResponse.json({ error: "Title and message required" }, { status: 400 });
  await connectDB();
  const n = await Notification.create({
    title: b.title.trim(), message: b.message.trim(),
    target: b.target || "All", type: b.type || "INFO",
    sentBy: a.user.email, status: b.status || "SENT",
    sentAt: (b.status || "SENT") === "SENT" ? new Date() : undefined,
  });
  return NextResponse.json({ data: n, message: "Sent" }, { status: 201 });
}