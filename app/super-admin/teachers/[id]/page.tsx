"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { ArrowLeft, Users, Phone, Mail, Award, BookOpen, CalendarDays, Loader2 } from "lucide-react";

export default function TeacherDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [teacher, setTeacher] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = String(params.id);
    fetch(`/api/teachers/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data) setTeacher(d.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-20">
          <Loader2 size={20} className="animate-spin text-[#176B3A]" />
          <span className="ml-2 text-sm text-[#849187]">Loading teacher…</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!teacher) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-10 text-center">
          <Users size={40} className="text-[#9AA69C]" />
          <h2 className="text-xl font-bold text-[#26372B]">Teacher not found</h2>
          <Link href="/super-admin/teachers" className="mt-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F]">
            Back to Teachers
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
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#58236F] text-2xl font-bold text-white">
              {teacher.name?.split(" ").slice(-1)[0]?.charAt(0)}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">{teacher.empId}</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">{teacher.name}</h2>
              <p className="mt-1 text-sm text-[#849187]">
                {teacher.subject} · {teacher.branchId?.name || "—"}
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Attendance", value: `${teacher.attendance}%`, icon: Users, color: "#176B3A", bg: "#EAF3EC" },
            { label: "Experience", value: teacher.experience, icon: Award, color: "#58236F", bg: "#F1EAF5" },
            { label: "Status", value: teacher.status, icon: CalendarDays, color: "#D19A32", bg: "#FBF3E4" },
            { label: "Subject", value: teacher.subject, icon: BookOpen, color: "#176B3A", bg: "#EAF3EC" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.label} className="rounded-xl border border-[#E5EBE5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#77847A]">{s.label}</p>
                    <h3 className="mt-2 text-lg font-bold text-[#243329]">{s.value}</h3>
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
          <h3 className="mb-4 font-bold text-[#26372B]">Teacher Info</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]"><Award size={15} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">Qualification</p>
                <p className="text-sm font-semibold text-[#26372B]">{teacher.qualification}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]"><Phone size={15} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">Phone</p>
                <p className="text-sm font-semibold text-[#26372B]">{teacher.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 md:col-span-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]"><Mail size={15} /></div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-[#849187]">Email</p>
                <p className="text-sm font-semibold text-[#26372B]">{teacher.email}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}