import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/lib/models/User";
import { verifyToken } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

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
    const role = sp.get("role") || "";

    const query: any = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
    if (role && role !== "All") query.role = role;

    const users = await User.find(query).select("-password").sort({ createdAt: -1 }).lean();
    return NextResponse.json({ data: users });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await checkAuth(req, ["SUPER_ADMIN"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const body = await req.json();
    const { email, password, name, role = "VIEWER" } = body;

    if (!email || !password || !name) {
      return NextResponse.json({ error: "email, password, name required" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be 6+ chars" }, { status: 400 });
    }

    await connectDB();
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return NextResponse.json({ error: "Email already exists" }, { status: 409 });

    const hashed = await hashPassword(password);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password: hashed,
      name: name.trim(),
      role,
    });

    const userObj = user.toObject();
    delete (userObj as any).password;
    return NextResponse.json({ data: userObj, message: "User created" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 });
  }
}