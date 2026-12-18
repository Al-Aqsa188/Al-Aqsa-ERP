"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { toast } from "@/components/ui/toast";
import { Eye, EyeOff, Mail, Lock, Loader2, ShieldCheck, Building2, Users, GraduationCap } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("admin@alaqsa.edu.pk");
  const [password, setPassword] = useState("admin123");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    if (!email) errs.email = "Email required";
    else if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Invalid email";
    if (!password) errs.password = "Password required";
    else if (password.length < 6) errs.password = "Password must be 6+ chars";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast(data.error || "Login failed", "error");
        setLoading(false);
        return;
      }

      toast(`Welcome back, ${data.user.name}!`);
      router.push("/super-admin");
      router.refresh();
    } catch {
      toast("Network error. Please try again.", "error");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9F6]">
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#176B3A] p-10 lg:flex">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/5" />
        <div className="absolute right-12 top-1/3 h-40 w-40 rounded-full bg-[#D6A342]/20" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-white/10">
              <Image src="/aims-logo.png" alt="AIMS Logo" fill sizes="56px" className="object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide text-white">AIMS</h1>
              <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-white/70">School ERP</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold leading-tight text-white">Central Administration<br />for 22 School Branches</h2>
          <p className="text-sm text-white/80">Manage students, teachers, fees, attendance, and reports from one powerful dashboard.</p>
          <div className="space-y-3">
            {[
              { icon: Building2, text: "22 branches under one roof" },
              { icon: Users, text: "8,450+ students tracked" },
              { icon: GraduationCap, text: "386+ teachers managed" },
              { icon: ShieldCheck, text: "Secure role-based access" },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.text} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white"><Icon size={17} /></div>
                  <span className="text-sm text-white/90">{f.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-white/60">© 2026 Al Aqsa Islamic Model School · All rights reserved</p>
      </aside>

      <main className="flex w-full flex-1 items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-[#EAF3EC]">
              <Image src="/aims-logo.png" alt="AIMS Logo" fill sizes="48px" className="object-contain" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#176B3A]">AIMS</h1>
              <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#718075]">School ERP</p>
            </div>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-[#203328]">Welcome back</h2>
            <p className="mt-1.5 text-sm text-[#849187]">Sign in to access your school dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Email Address</label>
              <div className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5 transition ${errors.email ? "border-[#941E36]" : "border-[#E3EAE3] focus-within:border-[#176B3A]"}`}>
                <Mail size={16} className="text-[#89958B]" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@alaqsa.edu.pk" className="w-full bg-transparent text-sm text-[#26372B] outline-none placeholder:text-[#9AA69C]" />
              </div>
              {errors.email && <p className="mt-1 text-[11px] text-[#941E36]">{errors.email}</p>}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#526256]">Password</label>
                <Link href="/forgot-password" className="text-[11px] font-semibold text-[#176B3A] hover:underline">Forgot?</Link>
              </div>
              <div className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5 transition ${errors.password ? "border-[#941E36]" : "border-[#E3EAE3] focus-within:border-[#176B3A]"}`}>
                <Lock size={16} className="text-[#89958B]" />
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-transparent text-sm text-[#26372B] outline-none placeholder:text-[#9AA69C]" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-[#89958B] hover:text-[#526256]" aria-label="Toggle password">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-[11px] text-[#941E36]">{errors.password}</p>}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#526256]">
              <input type="checkbox" className="h-3.5 w-3.5 accent-[#176B3A]" /> Remember me for 30 days
            </label>

            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#176B3A] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12582F] disabled:opacity-70">
              {loading ? <><Loader2 size={16} className="animate-spin" />Signing in…</> : "Sign In"}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-[#E3EAE3] bg-[#F7FAF7] p-3">
            <p className="text-[11px] text-[#849187]">
              <strong className="text-[#526256]">Demo credentials:</strong><br />
              Email: <span className="font-mono text-[#176B3A]">admin@alaqsa.edu.pk</span><br />
              Password: <span className="font-mono text-[#176B3A]">admin123</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}