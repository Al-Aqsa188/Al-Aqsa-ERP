"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { ArrowLeft, GraduationCap, Phone, UserRound, MapPin, CalendarDays, Loader2 } from "lucide-react";

export default function StudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = String(params.id);
    fetch(`/api/students/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data) setStudent(d.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-20">
          <Loader2 size={20} className="animate-spin text-[#176B3A]" />
          <span className="ml-2 text-sm text-[#849187]">Loading student…</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!student) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-10 text-center">
          <GraduationCap size={40} className="text-[#9AA69C]" />
          <h2 className="text-xl font-bold text-[#26372B]">Student not found</h2>
          <Link href="/super-admin/students" className="mt-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F]">
            Back to Students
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
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#176B3A] text-2xl font-bold text-white">
              {student.name?.charAt(0)}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">{student.rollNo}</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">{student.name}</h2>
              <p className="mt-1 text-sm text-[#849187]">
                {student.classId ? `${student.classId.name} - ${student.classId.section}` : "Class not assigned"} · {student.branchId?.name || "—"}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E5EBE5] bg-white p-5">
          <h3 className="mb-4 font-bold text-[#26372B]">Personal Information</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center gap-2">
              <UserRound size={14} className="text-[#849187]" />
              <span className="text-sm text-[#849187]">Father:</span>
              <span className="text-sm font-medium text-[#26372B]">{student.fatherName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-[#849187]" />
              <span className="text-sm text-[#849187]">Phone:</span>
              <span className="text-sm font-medium text-[#26372B]">{student.phone}</span>
            </div>
            {student.guardianPhone && (
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#849187]" />
                <span className="text-sm text-[#849187]">Guardian:</span>
                <span className="text-sm font-medium text-[#26372B]">{student.guardianPhone}</span>
              </div>
            )}
            {student.address && (
              <div className="flex items-start gap-2 md:col-span-2">
                <MapPin size={14} className="mt-0.5 text-[#849187]" />
                <span className="text-sm text-[#849187]">Address:</span>
                <span className="text-sm font-medium text-[#26372B]">{student.address}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <CalendarDays size={14} className="text-[#849187]" />
              <span className="text-sm text-[#849187]">Admitted:</span>
              <span className="text-sm font-medium text-[#26372B]">
                {student.admissionDate ? new Date(student.admissionDate).toLocaleDateString() : "—"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <GraduationCap size={14} className="text-[#849187]" />
              <span className="text-sm text-[#849187]">Branch:</span>
              <span className="text-sm font-medium text-[#26372B]">{student.branchId?.name || "—"}</span>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}