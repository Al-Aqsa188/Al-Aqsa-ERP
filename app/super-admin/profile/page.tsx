"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Calendar,
  Clock,
  Save,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  LogOut,
} from "lucide-react";

interface Profile {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  lastLoginAt?: string;
  createdAt?: string;
  isActive: boolean;
}

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  BRANCH_ADMIN: "Branch Admin",
  ACCOUNTANT: "Accountant",
  TEACHER: "Teacher",
  VIEWER: "Viewer",
};

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [tab, setTab] = useState<"info" | "password">("info");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.data) {
          setProfile(d.data);
          setName(d.data.name || "");
          setEmail(d.data.email || "");
          setPhone(d.data.phone || "");
        }
      })
      .catch(() => toast("Failed to load profile", "error"))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast("Name required", "error");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast("Invalid email", "error");
      return;
    }

    setSavingInfo(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Update failed", "error");
        return;
      }
      toast("Profile updated");
      if (data.data) {
        setProfile(data.data);
        setName(data.data.name);
        setEmail(data.data.email);
        setPhone(data.data.phone || "");
      }
    } catch {
      toast("Network error", "error");
    } finally {
      setSavingInfo(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast("Current password required", "error");
      return;
    }
    if (newPassword.length < 6) {
      toast("New password must be at least 6 characters", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast("Passwords don't match", "error");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Password change failed", "error");
        return;
      }
      toast("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast("Network error", "error");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("Logged out");
    router.push("/login");
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-20">
          <Loader2 size={20} className="animate-spin text-[#176B3A]" />
          <span className="ml-2 text-sm text-[#849187]">Loading profile…</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-10 text-center">
          <UserRound size={40} className="text-[#9AA69C]" />
          <h2 className="text-xl font-bold text-[#26372B]">Profile not found</h2>
          <button
            onClick={() => router.push("/login")}
            className="mt-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white"
          >
            Go to Login
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const initial = profile.name?.charAt(0).toUpperCase() || "U";
  const roleLabel = roleLabels[profile.role] || profile.role;

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">
            ACCOUNT
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">
            My Profile
          </h2>
          <p className="mt-1 text-sm text-[#849187]">
            Manage your account information and password.
          </p>
        </section>

        <section className="rounded-xl border border-[#E5EBE5] bg-white p-6">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#176B3A] text-3xl font-bold text-white">
              {initial}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-[#26372B]">
                {profile.name}
              </h3>
              <p className="mt-1 text-sm text-[#849187]">{profile.email}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F8E9ED] px-2.5 py-1 text-[11px] font-bold text-[#941E36]">
                  <ShieldCheck size={11} /> {roleLabel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF3EC] px-2.5 py-1 text-[11px] font-bold text-[#176B3A]">
                  {profile.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E8EEE8] pt-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]">
                <Calendar size={15} />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">
                  Member Since
                </p>
                <p className="text-sm font-semibold text-[#26372B]">
                  {profile.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString()
                    : "—"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]">
                <Clock size={15} />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">
                  Last Login
                </p>
                <p className="text-sm font-semibold text-[#26372B]">
                  {profile.lastLoginAt
                    ? new Date(profile.lastLoginAt).toLocaleString()
                    : "—"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E5EBE5] bg-white">
          <div className="flex border-b border-[#E8EEE8]">
            <button
              onClick={() => setTab("info")}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition ${
                tab === "info"
                  ? "border-b-2 border-[#176B3A] text-[#176B3A]"
                  : "text-[#849187] hover:text-[#526256]"
              }`}
            >
              <UserRound size={15} /> Personal Information
            </button>
            <button
              onClick={() => setTab("password")}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition ${
                tab === "password"
                  ? "border-b-2 border-[#176B3A] text-[#176B3A]"
                  : "text-[#849187] hover:text-[#526256]"
              }`}
            >
              <Lock size={15} /> Change Password
            </button>
          </div>

          <div className="p-6">
            {tab === "info" && (
              <form onSubmit={handleSaveInfo} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
                      Full Name
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2.5 focus-within:border-[#176B3A]">
                      <UserRound size={15} className="text-[#89958B]" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ahmed Khan"
                        className="w-full bg-transparent text-sm text-[#26372B] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
                      Email Address
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2.5 focus-within:border-[#176B3A]">
                      <Mail size={15} className="text-[#89958B]" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@alaqsa.edu.pk"
                        className="w-full bg-transparent text-sm text-[#26372B] outline-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
                      Phone Number{" "}
                      <span className="font-normal text-[#849187]">(optional)</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2.5 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
                    />
                  </div>
                </div>

                <div className="flex justify-end border-t border-[#E8EEE8] pt-5">
                  <button
                    type="submit"
                    disabled={savingInfo}
                    className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70"
                  >
                    {savingInfo ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    {savingInfo ? "Saving…" : "Save Changes"}
                  </button>
                </div>
              </form>
            )}

            {tab === "password" && (
              <form onSubmit={handleSavePassword} className="space-y-5">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
                      Current Password
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2.5 focus-within:border-[#176B3A]">
                      <Lock size={15} className="text-[#89958B]" />
                      <input
                        type={showCurrent ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-transparent text-sm text-[#26372B] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="text-[#89958B] hover:text-[#526256]"
                      >
                        {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
                      New Password
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2.5 focus-within:border-[#176B3A]">
                      <Lock size={15} className="text-[#89958B]" />
                      <input
                        type={showNew ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-transparent text-sm text-[#26372B] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="text-[#89958B] hover:text-[#526256]"
                      >
                        {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
                      Confirm New Password
                    </label>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2.5 focus-within:border-[#176B3A]">
                      <Lock size={15} className="text-[#89958B]" />
                      <input
                        type={showConfirm ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="w-full bg-transparent text-sm text-[#26372B] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="text-[#89958B] hover:text-[#526256]"
                      >
                        {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end border-t border-[#E8EEE8] pt-5">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70"
                  >
                    {savingPassword ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Lock size={15} />
                    )}
                    {savingPassword ? "Updating…" : "Change Password"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[#F5D7DC] bg-[#FDF7F8] p-5">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-bold text-[#941E36]">Sign Out</p>
              <p className="mt-1 text-sm text-[#A25F6E]">
                Log out of your account on this device.
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-[#941E36] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7A1929]"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}