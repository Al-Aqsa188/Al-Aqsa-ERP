"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { BarChart3, Wallet, ClipboardCheck, Building2, Loader2, TrendingUp } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";

export default function ReportsPage() {
  const [stats, setStats] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard/stats").then(r => r.json()),
      fetch("/api/branches?limit=100").then(r => r.json()),
    ]).then(([s, b]) => {
      if (s.data) setStats(s.data);
      if (b.data) setBranches(b.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-20">
          <Loader2 size={20} className="animate-spin text-[#176B3A]" />
          <span className="ml-2 text-sm">Loading reports…</span>
        </div>
      </DashboardLayout>
    );
  }

  const branchChartData = branches.slice(0, 6).map(b => ({ name: b.name.split(" ")[0], students: b.students, teachers: b.teachers }));
  const pieData = branches.slice(0, 6).map((b, i) => ({
    name: b.name,
    value: b.students,
    color: ["#176B3A", "#58236F", "#D19A32", "#941E36", "#4A90A4", "#9AA69C"][i % 6],
  }));

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">ANALYTICS</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">Reports & Analytics</h2>
          <p className="mt-1 text-sm text-[#849187]">Real-time data from your school network.</p>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3EC] text-[#176B3A]"><Wallet size={21} /></div>
            <div className="flex-1">
              <p className="text-xs text-[#849187]">Total Collected</p>
              <h3 className="mt-1 text-xl font-bold">Rs. {(stats?.totalCollected || 0).toLocaleString()}</h3>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1EAF5] text-[#58236F]"><Building2 size={21} /></div>
            <div className="flex-1">
              <p className="text-xs text-[#849187]">Active Branches</p>
              <h3 className="mt-1 text-xl font-bold">{stats?.branches || 0}</h3>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-xl border bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBF3E4] text-[#9A6A16]"><ClipboardCheck size={21} /></div>
            <div className="flex-1">
              <p className="text-xs text-[#849187]">Total Students</p>
              <h3 className="mt-1 text-xl font-bold">{stats?.students || 0}</h3>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-xl border bg-white p-5">
            <h3 className="mb-4 font-bold">Students vs Teachers by Branch</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchChartData}>
                  <CartesianGrid stroke="#EDF1ED" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="students" name="Students" fill="#176B3A" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="teachers" name="Teachers" fill="#58236F" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <h3 className="mb-4 font-bold">Student Distribution</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={2}>
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="border-b p-5">
            <h3 className="font-bold">Branch Performance Overview</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F6] text-xs">
                <tr>
                  <th className="px-5 py-4">Branch</th><th className="px-5 py-4">Students</th>
                  <th className="px-5 py-4">Teachers</th><th className="px-5 py-4">Attendance</th><th className="px-5 py-4">Fee Recovery</th>
                </tr>
              </thead>
              <tbody>
                {branches.map(b => (
                  <tr key={b._id} className="border-t hover:bg-[#FAFCFA]">
                    <td className="px-5 py-4 font-semibold">{b.name}</td>
                    <td className="px-5 py-4">{b.students}</td>
                    <td className="px-5 py-4">{b.teachers}</td>
                    <td className="px-5 py-4 font-medium text-[#176B3A]">{b.attendance}%</td>
                    <td className="px-5 py-4 font-medium text-[#D19A32]">{b.feeRecovery}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}