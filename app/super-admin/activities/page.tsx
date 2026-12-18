"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Bell, Users, Building2, Wallet, FileText, Receipt, Loader2 } from "lucide-react";

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/students?limit=5").then(r => r.json()).catch(() => ({ data: [] })),
      fetch("/api/teachers?limit=5").then(r => r.json()).catch(() => ({ data: [] })),
      fetch("/api/payments?limit=5").then(r => r.json()).catch(() => ({ data: [] })),
      fetch("/api/admissions?limit=5").then(r => r.json()).catch(() => ({ data: [] })),
      fetch("/api/notifications?limit=5").then(r => r.json()).catch(() => ({ data: [] })),
    ]).then(([students, teachers, payments, admissions, notifications]) => {
      const list: any[] = [];
      (students.data || []).forEach((s: any) => list.push({
        type: "Student", title: `Student: ${s.name}`, detail: `Roll ${s.rollNo}`, date: s.createdAt, icon: Users, color: "#176B3A", bg: "#EAF3EC",
      }));
      (teachers.data || []).forEach((t: any) => list.push({
        type: "Teacher", title: `Teacher: ${t.name}`, detail: t.subject, date: t.createdAt, icon: Users, color: "#58236F", bg: "#F1EAF5",
      }));
      (payments.data || []).forEach((p: any) => list.push({
        type: "Payment", title: `Payment: Rs. ${p.amount?.toLocaleString()}`, detail: p.studentId?.name, date: p.createdAt, icon: Wallet, color: "#D19A32", bg: "#FBF3E4",
      }));
      (admissions.data || []).forEach((a: any) => list.push({
        type: "Admission", title: `Application: ${a.name}`, detail: a.status, date: a.createdAt, icon: FileText, color: "#176B3A", bg: "#EAF3EC",
      }));
      (notifications.data || []).forEach((n: any) => list.push({
        type: "Notification", title: n.title, detail: n.message?.slice(0, 60), date: n.createdAt, icon: Bell, color: "#941E36", bg: "#F8E9ED",
      }));
      list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setActivities(list.slice(0, 30));
    }).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">ACTIVITY LOG</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">Recent Activities</h2>
          <p className="mt-1 text-sm text-[#849187]">Live log of recent school network activity.</p>
        </section>

        <section className="overflow-hidden rounded-xl border bg-white">
          {loading ? (
            <div className="p-12 text-center"><Loader2 size={20} className="mx-auto animate-spin" /></div>
          ) : activities.length === 0 ? (
            <div className="p-12 text-center">
              <Bell size={32} className="mx-auto text-[#9AA69C]" />
              <p className="mt-3 text-sm">No activities yet</p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8EEE8]">
              {activities.map((a, i) => {
                const Icon = a.icon;
                return (
                  <div key={i} className="flex items-start gap-4 p-5 hover:bg-[#FAFCFA]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: a.bg, color: a.color }}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap gap-2 items-center">
                        <p className="text-sm font-semibold text-[#26372B]">{a.title}</p>
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ backgroundColor: a.bg, color: a.color }}>{a.type}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#849187]">{a.detail || "—"}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#9AA69C]">
                      {a.date ? new Date(a.date).toLocaleString() : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}