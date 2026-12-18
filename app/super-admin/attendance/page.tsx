"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { UserCheck, UserX, Clock, Calendar, Filter, Loader2, Check, Save } from "lucide-react";

export default function AttendancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [branchId, setBranchId] = useState("All");
  const [classId, setClassId] = useState("All");
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/branches?limit=100").then((r) => r.json()).then((d) => setBranches(d.data || [])).catch(() => {});
    fetch("/api/classes").then((r) => r.json()).then((d) => setClasses(d.data || [])).catch(() => {});
  }, []);

  const fetchStudents = useCallback(async () => {
    if (branchId === "All") { setStudents([]); return; }
    setLoading(true);
    try {
      const params = new URLSearchParams({ branchId, limit: "200" });
      const res = await fetch(`/api/students?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setStudents(data.data || []);
    } catch { toast("Network error", "error"); }
    finally { setLoading(false); }
  }, [branchId]);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ date });
      if (branchId !== "All") params.set("branchId", branchId);
      if (classId !== "All") params.set("classId", classId);
      const res = await fetch(`/api/attendance?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setRecords(data.data || []);
        const map: Record<string, string> = {};
        (data.data || []).forEach((r: any) => { map[r.studentId?._id] = r.status; });
        setMarks(map);
      }
    } catch { toast("Network error", "error"); }
    finally { setLoading(false); }
  }, [date, branchId, classId]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);
  useEffect(() => { fetchAttendance(); }, [fetchAttendance]);

  const filteredStudents = students.filter((s) => classId === "All" || s.classId?._id === classId);

  const handleSave = async () => {
    if (branchId === "All") { toast("Select a branch first", "error"); return; }
    const toSave = filteredStudents.filter((s) => marks[s._id]).map((s) => ({
      studentId: s._id,
      date,
      status: marks[s._id],
      branchId,
      classId: s.classId?._id || null,
    }));
    if (toSave.length === 0) { toast("Mark at least one student", "error"); return; }

    setSaving(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ records: toSave }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Failed", "error"); return; }
      toast(data.message || "Attendance saved");
      fetchAttendance();
    } catch { toast("Network error", "error"); }
    finally { setSaving(false); }
  };

  const stats = [
    { label: "Total Students", value: filteredStudents.length, icon: UserCheck, color: "#176B3A", bg: "#EAF3EC" },
    { label: "Present", value: filteredStudents.filter((s) => marks[s._id] === "PRESENT").length, icon: Check, color: "#176B3A", bg: "#EAF3EC" },
    { label: "Absent", value: filteredStudents.filter((s) => marks[s._id] === "ABSENT").length, icon: UserX, color: "#941E36", bg: "#F8E9ED" },
    { label: "Late", value: filteredStudents.filter((s) => marks[s._id] === "LATE").length, icon: Clock, color: "#D19A32", bg: "#FBF3E4" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
          <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">Attendance</h2>
          <p className="mt-1 text-sm text-[#89958B]">Mark and track daily student attendance.</p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.label} className="rounded-xl border border-[#E5EDE5] bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#718075]">{s.label}</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#26372B]">{s.value}</h3>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: s.bg, color: s.color }}>
                    <Icon size={21} />
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section className="flex flex-wrap gap-3 rounded-xl border border-[#E5EDE5] bg-white p-4">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-[#89958B]" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none" />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-[#89958B]" />
            <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none">
              <option value="All">Select Branch</option>
              {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <select value={classId} onChange={(e) => setClassId(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none">
              <option value="All">All Classes</option>
              {classes.map((c) => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
            </select>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || branchId === "All"}
            className="ml-auto flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-50"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Saving…" : "Save Attendance"}
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
              <Loader2 size={16} className="animate-spin" /> Loading…
            </div>
          ) : branchId === "All" ? (
            <div className="p-12 text-center">
              <Filter size={32} className="mx-auto text-[#9AA69C]" />
              <p className="mt-3 text-sm font-medium text-[#526256]">Select a branch to start</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-12 text-center">
              <UserCheck size={32} className="mx-auto text-[#9AA69C]" />
              <p className="mt-3 text-sm font-medium text-[#526256]">No students found</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Student</th>
                  <th className="px-5 py-4 font-semibold">Class</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#26372B]">{s.name}</p>
                      <p className="text-xs text-[#89958B]">{s.rollNo}</p>
                    </td>
                    <td className="px-5 py-4 text-[#58665B]">
                      {s.classId ? `${s.classId.name} - ${s.classId.section}` : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {["PRESENT", "ABSENT", "LATE"].map((status) => {
                          const active = marks[s._id] === status;
                          const colors = status === "PRESENT" ? "bg-[#176B3A] text-white" : status === "ABSENT" ? "bg-[#941E36] text-white" : "bg-[#D19A32] text-white";
                          const inactive = status === "PRESENT" ? "text-[#176B3A] hover:bg-[#EAF3EC]" : status === "ABSENT" ? "text-[#941E36] hover:bg-[#F8E9ED]" : "text-[#D19A32] hover:bg-[#FBF3E4]";
                          return (
                            <button
                              key={status}
                              onClick={() => setMarks({ ...marks, [s._id]: status })}
                              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${active ? colors : `border border-[#E3EAE3] ${inactive}`}`}
                            >
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}