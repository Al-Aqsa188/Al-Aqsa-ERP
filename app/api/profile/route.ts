import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/lib/models/User";
import { verifyToken } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get("auth-token")?.value;
  if (!token) return { error: "Unauthorized", status: 401 } as const;
  const user = await verifyToken(token);
  if (!user) return { error: "Invalid token", status: 401 } as const;
  return { user } as const;
}

/* ============ GET /api/profile ============ */
export async function GET(req: NextRequest) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await connectDB();

    const user = await User.findById(auth.user.userId)
      .select("-password")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ data: user });
  } catch (error: any) {
    console.error("[GET /api/profile]", error);
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}

/* ============ PUT /api/profile ============ */
export async function PUT(req: NextRequest) {
  try {
    const auth = await checkAuth(req);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const { name, email, phone, currentPassword, newPassword } = body;

    await connectDB();

    const user = await User.findById(auth.user.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    /* ---- Update name ---- */
    if (name !== undefined && String(name).trim()) {
      user.name = String(name).trim();
    }

    /* ---- Update email ---- */
    if (email !== undefined && String(email).trim()) {
      const cleanEmail = String(email).toLowerCase().trim();
      if (cleanEmail !== user.email) {
        if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
          return NextResponse.json(
            { error: "Invalid email address" },
            { status: 400 }
          );
        }
        const exists = await User.findOne({ email: cleanEmail });
        if (exists) {
          return NextResponse.json(
            { error: "Email already in use" },
            { status: 409 }
          );
        }
        user.email = cleanEmail;
      }
    }

    /* ---- Update phone (if field exists on User schema) ---- */
    if (phone !== undefined) {
      (user as any).phone = String(phone).trim() || undefined;
    }

    /* ---- Change password ---- */
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password required to change password" },
          { status: 400 }
        );
      }
      if (String(newPassword).length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters" },
          { status: 400 }
        );
      }
      const valid = await verifyPassword(String(currentPassword), user.password);
      if (!valid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 401 }
        );
      }
      user.password = await hashPassword(String(newPassword));
    }

    await user.save();

    const obj = user.toObject();
    delete (obj as any).password;

    return NextResponse.json({
      data: obj,
      message: "Profile updated successfully",
    });
  } catch (error: any) {
    console.error("[PUT /api/profile]", error);
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}