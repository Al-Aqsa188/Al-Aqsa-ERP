"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  Users,
  GraduationCap,
  Building2,
  Wallet,
  UserPlus,
  TrendingUp,
  ArrowUpRight,
  CalendarDays,
  ClipboardCheck,
  Loader2,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

/* ============ STATIC CHART DATA (visuals) ============ */
const admissionsData = [
  { month: "Jan", students: 420 },
  { month: "Feb", students: 510 },
  { month: "Mar", students: 480 },
  { month: "Apr", students: 620 },
  { month: "May", students: 580 },
  { month: "Jun", students: 720 },
  { month: "Jul", students: 850 },
  { month: "Aug", students: 790 },
  { month: "Sep", students: 920 },
  { month: "Oct", students: 870 },
  { month: "Nov", students: 980 },
  { month: "Dec", students: 1050 },
];

const attendanceData = [
  { day: "Mon", attendance: 94 },
  { day: "Tue", attendance: 91 },
  { day: "Wed", attendance: 96 },
  { day: "Thu", attendance: 89 },
  { day: "Fri", attendance: 93 },
];

/* ============ MAIN COMPONENT ============ */
export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/stats").then((r) => r.json()).catch(() => ({})),
      fetch("/api/branches?limit=5").then((r) => r.json()).catch(() => ({})),
    ])
      .then(([s, b]) => {
        if (s.data) setStats(s.data);
        if (b.data) setBranches(b.data);
      })
      .finally(() => setLoading(false));
  }, []);

  /* Real stats cards from DB */
  const statCards = [
    {
      title: "Total Students",
      value: stats?.students ?? "—",
      change: "+12.8%",
      description: "Across all branches",
      icon: GraduationCap,
      color: "#176B3A",
      bg: "#EAF3EC",
    },
    {
      title: "Total Teachers",
      value: stats?.teachers ?? "—",
      change: "+8.2%",
      description: "Active teaching staff",
      icon: Users,
      color: "#58236F",
      bg: "#F1EAF5",
    },
    {
      title: "Total Branches",
      value: stats?.branches ?? "—",
      change: "Active",
      description: "School network",
      icon: Building2,
      color: "#D19A32",
      bg: "#FBF3E4",
    },
    {
      title: "Fee Collection",
      value:
        stats?.totalCollected !== undefined
          ? `Rs. ${(stats.totalCollected / 1000000).toFixed(2)}M`
          : "—",
      change: "+14.5%",
      description: "Total collected",
      icon: Wallet,
      color: "#941E36",
      bg: "#F8E9ED",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-7">
        {/* PAGE HEADING */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">
              Central Administration
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">
              Dashboard Overview
            </h2>
            <p className="mt-1 text-sm text-[#849187]">
              Monitor your entire school network from one place.
            </p>
          </div>

          <div className="flex gap-2">
            <button className="flex items-center gap-2 rounded-lg border border-[#E1E9E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#526256] hover:bg-[#F7FAF7]">
              <CalendarDays size={16} /> This Month
            </button>
          </div>
        </section>

        {/* LOADING STATE */}
        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E5EBE5] bg-white p-12">
            <Loader2 size={18} className="animate-spin text-[#176B3A]" />
            <span className="text-sm text-[#849187]">Loading dashboard…</span>
          </div>
        ) : (
          <>
            {/* STATISTICS — REAL FROM DB */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[#E5EBE5] bg-white p-5 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/5"
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl"
                        style={{ backgroundColor: item.bg, color: item.color }}
                      >
                        <Icon size={22} />
                      </div>
                    </div>

                    <p className="mt-4 text-sm font-medium text-[#77847A]">
                      {item.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <h3 className="text-[26px] font-bold tracking-tight text-[#243329]">
                        {item.value}
                      </h3>
                      <span className="flex items-center gap-1 rounded-md bg-[#EAF3EC] px-2 py-1 text-[10px] font-bold text-[#176B3A]">
                        <TrendingUp size={12} />
                        {item.change}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#9AA69C]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* QUICK SUMMARY */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="flex items-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3EC] text-[#176B3A]">
                  <ClipboardCheck size={21} />
                </div>
                <div>
                  <p className="text-xs text-[#849187]">Pending Fees</p>
                  <h3 className="mt-1 text-xl font-bold text-[#243329]">
                    Rs. {((stats?.totalPending || 0) / 1000000).toFixed(2)}M
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1EAF5] text-[#58236F]">
                  <UserPlus size={21} />
                </div>
                <div>
                  <p className="text-xs text-[#849187]">Fee Collected</p>
                  <h3 className="mt-1 text-xl font-bold text-[#243329]">
                    Rs. {((stats?.totalCollected || 0) / 1000000).toFixed(2)}M
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-[#E5EBE5] bg-white p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8E9ED] text-[#941E36]">
                  <Building2 size={21} />
                </div>
                <div>
                  <p className="text-xs text-[#849187]">Active Branches</p>
                  <h3 className="mt-1 text-xl font-bold text-[#243329]">
                    {stats?.branches ?? 0}
                  </h3>
                </div>
              </div>
            </section>

            {/* CHARTS */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="rounded-xl border border-[#E5EBE5] bg-white p-5 xl:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-[#26372B]">
                      Admissions Overview
                    </h3>
                    <p className="mt-1 text-xs text-[#849187]">
                      Monthly admission trends (sample data)
                    </p>
                  </div>
                </div>

                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={admissionsData}>
                      <defs>
                        <linearGradient
                          id="admissionFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#176B3A"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="100%"
                            stopColor="#176B3A"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        stroke="#EDF1ED"
                        strokeDasharray="4 4"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#849187", fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#849187", fontSize: 11 }}
                      />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="students"
                        stroke="#176B3A"
                        strokeWidth={3}
                        fill="url(#admissionFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5EBE5] bg-white p-5">
                <h3 className="font-bold text-[#26372B]">Weekly Attendance</h3>
                <p className="mt-1 text-xs text-[#849187]">
                  Average student attendance
                </p>

                <div className="mt-5 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-[#176B3A]">92.8%</p>
                    <p className="mt-1 text-xs text-[#849187]">
                      Overall attendance
                    </p>
                  </div>
                </div>

                <div className="mt-5 h-[180px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceData}>
                      <CartesianGrid
                        stroke="#EDF1ED"
                        strokeDasharray="4 4"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#849187", fontSize: 10 }}
                      />
                      <YAxis domain={[0, 100]} hide />
                      <Tooltip />
                      <Bar
                        dataKey="attendance"
                        fill="#176B3A"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* BRANCH TABLE — REAL FROM DB */}
            <section className="overflow-hidden rounded-xl border border-[#E5EBE5] bg-white">
              <div className="flex flex-col justify-between gap-3 border-b border-[#E8EEE8] p-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-[#26372B]">
                    Branch Performance
                  </h3>
                  <p className="mt-1 text-xs text-[#849187]">
                    Top branches from database
                  </p>
                </div>
                <Link
                  href="/super-admin/branches"
                  className="flex items-center gap-2 text-xs font-semibold text-[#176B3A] hover:underline"
                >
                  View All Branches <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="overflow-x-auto">
                {branches.length === 0 ? (
                  <div className="p-12 text-center">
                    <Building2
                      size={32}
                      className="mx-auto text-[#9AA69C]"
                    />
                    <p className="mt-3 text-sm font-medium text-[#526256]">
                      No branches yet
                    </p>
                  </div>
                ) : (
                  <table className="w-full min-w-[700px] text-left">
                    <thead className="bg-[#F7F9F6]">
                      <tr className="text-[11px] uppercase tracking-wide text-[#849187]">
                        <th className="px-5 py-4 font-semibold">Branch</th>
                        <th className="px-5 py-4 font-semibold">Students</th>
                        <th className="px-5 py-4 font-semibold">Teachers</th>
                        <th className="px-5 py-4 font-semibold">Attendance</th>
                        <th className="px-5 py-4 font-semibold">Fee</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF1ED]">
                      {branches.map((b) => (
                        <tr
                          key={b._id}
                          className="transition-colors hover:bg-[#FAFCFA]"
                        >
                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold text-[#344439]">
                              {b.name}
                            </p>
                            <p className="mt-1 text-[11px] text-[#9AA69C]">
                              {b.code}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-[#526256]">
                            {b.students}
                          </td>
                          <td className="px-5 py-4 text-sm text-[#526256]">
                            {b.teachers}
                          </td>
                          <td className="px-5 py-4 text-sm font-semibold text-[#176B3A]">
                            {b.attendance}%
                          </td>
                          <td className="px-5 py-4 text-sm font-semibold text-[#D19A32]">
                            {b.feeRecovery}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </>
        )}

        <p className="pb-3 text-center text-[11px] text-[#9AA69C]">
          © 2026 Al Aqsa Islamic Model School · Central Management System
        </p>
      </div>
    </DashboardLayout>
  );
}