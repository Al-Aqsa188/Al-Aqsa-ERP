"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { ArrowLeft, Building2, MapPin, Phone, Mail, UserRound, GraduationCap, Users, Loader2 } from "lucide-react";

export default function BranchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [branch, setBranch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = String(params.id);
    fetch(`/api/branches/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data) setBranch(d.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-20">
          <Loader2 size={20} className="animate-spin text-[#176B3A]" />
          <span className="ml-2 text-sm text-[#849187]">Loading branch…</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!branch) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-10 text-center">
          <Building2 size={40} className="text-[#9AA69C]" />
          <h2 className="text-xl font-bold text-[#26372B]">Branch not found</h2>
          <Link href="/super-admin/branches" className="mt-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F]">
            Back to Branches
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <button onClick={() => router.back()} className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-[#526256] hover:text-[#176B3A]">
            <ArrowLeft size={15} /> Back
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">
              {branch.code} · {branch.city}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">
              {branch.name}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-[#849187]">
              <MapPin size={13} /> {branch.address}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Students", value: branch.students, icon: GraduationCap, color: "#176B3A", bg: "#EAF3EC" },
            { label: "Teachers", value: branch.teachers, icon: Users, color: "#58236F", bg: "#F1EAF5" },
            { label: "Attendance", value: `${branch.attendance}%`, icon: Building2, color: "#176B3A", bg: "#EAF3EC" },
            { label: "Fee Recovery", value: `${branch.feeRecovery}%`, icon: Building2, color: "#D19A32", bg: "#FBF3E4" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.label} className="rounded-xl border border-[#E5EBE5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#77847A]">{s.label}</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#243329]">{s.value}</h3>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: s.bg, color: s.color }}>
                    <Icon size={21} />
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section className="rounded-xl border border-[#E5EBE5] bg-white p-5">
          <h3 className="mb-4 font-bold text-[#26372B]">Branch Info</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]"><UserRound size={15} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">Principal</p>
                <p className="text-sm font-semibold text-[#26372B]">{branch.principal}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]"><Phone size={15} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">Phone</p>
                <p className="text-sm font-semibold text-[#26372B]">{branch.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 md:col-span-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]"><Mail size={15} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">Email</p>
                <p className="text-sm font-semibold text-[#26372B]">{branch.email}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}