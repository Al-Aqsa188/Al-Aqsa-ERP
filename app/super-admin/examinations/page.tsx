"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { FileText, Plus, Search, Filter, Calendar, Clock, CheckCircle2, Trash2, Loader2 } from "lucide-react";

export default function ExaminationsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter !== "All") params.set("status", statusFilter);
      const res = await fetch(`/api/examinations?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setExams(data.data || []);
    } catch { toast("Network error", "error"); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => {
    fetch("/api/branches?limit=100").then((r) => r.json()).then((d) => setBranches(d.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchExams, 300);
    return () => clearTimeout(t);
  }, [fetchExams]);

  const updateStatus = async (id: string, status: string, title: string) => {
    const res = await fetch(`/api/examinations/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
    });
    if (res.ok) { toast(`${title}: ${status.toLowerCase()}`); fetchExams(); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this exam?")) return;
    const res = await fetch(`/api/examinations/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Deleted"); fetchExams(); }
  };

  const stats = [
    { label: "Total Exams", value: exams.length, icon: FileText, color: "#176B3A", bg: "#EAF3EC" },
    { label: "Upcoming", value: exams.filter((e) => e.status === "UPCOMING").length, icon: Calendar, color: "#58236F", bg: "#F1EAF5" },
    { label: "Ongoing", value: exams.filter((e) => e.status === "ONGOING").length, icon: Clock, color: "#D19A32", bg: "#FBF3E4" },
    { label: "Completed", value: exams.filter((e) => e.status === "COMPLETED").length, icon: CheckCircle2, color: "#176B3A", bg: "#EAF3EC" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">Examinations</h2>
            <p className="mt-1 text-sm text-[#89958B]">Schedule and manage exams across branches.</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]">
            <Plus size={16} /> Create Exam
          </button>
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

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#E8EEE8] p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 md:max-w-sm">
              <Search size={17} className="text-[#89958B]" />
              <input type="search" placeholder="Search exams…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none">
                <option value="All">All Status</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="ONGOING">Ongoing</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading exams…
              </div>
            ) : exams.length === 0 ? (
              <div className="p-12 text-center">
                <FileText size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No exams yet</p>
              </div>
            ) : (
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Exam</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Duration</th>
                    <th className="px-5 py-4 font-semibold">Students</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((e) => (
                    <tr key={e._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#26372B]">{e.title}</p>
                        <p className="text-[11px] text-[#849187]">{e.examNo} · {e.term}</p>
                      </td>
                      <td className="px-5 py-4 text-[#526256]">{e.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 text-xs text-[#526256]">
                        <p>{new Date(e.startDate).toLocaleDateString()}</p>
                        <p className="text-[10px] text-[#849187]">to {new Date(e.endDate).toLocaleDateString()}</p>
                      </td>
                      <td className="px-5 py-4 font-medium text-[#26372B]">{e.totalStudents}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          e.status === "UPCOMING" ? "bg-[#F1EAF5] text-[#58236F]" :
                          e.status === "ONGOING" ? "bg-[#FBF3E4] text-[#9A6A16]" :
                          "bg-[#EAF3EC] text-[#176B3A]"
                        }`}>{e.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1">
                          {e.status === "UPCOMING" && (
                            <button onClick={() => updateStatus(e._id, "ONGOING", e.title)} className="rounded-lg p-1.5 text-[#D19A32] hover:bg-[#FBF3E4]" title="Start">
                              <Clock size={16} />
                            </button>
                          )}
                          {e.status === "ONGOING" && (
                            <button onClick={() => updateStatus(e._id, "COMPLETED", e.title)} className="rounded-lg p-1.5 text-[#176B3A] hover:bg-[#EAF3EC]" title="Complete">
                              <CheckCircle2 size={16} />
                            </button>
                          )}
                          <button onClick={() => handleDelete(e._id)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <AddExamDialog open={addOpen} onClose={() => setAddOpen(false)} branches={branches} onSaved={() => { setAddOpen(false); fetchExams(); }} />
      </div>
    </DashboardLayout>
  );
}

function AddExamDialog({ open, onClose, onSaved, branches }: any) {
  const [form, setForm] = useState({ title: "Mid-Term Exam", term: "Term 1", branchId: "", startDate: "", endDate: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.branchId || !form.startDate || !form.endDate) { toast("Fill all fields", "error"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/examinations", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Failed", "error"); return; }
      toast("Exam created");
      setForm({ title: "Mid-Term Exam", term: "Term 1", branchId: "", startDate: "", endDate: "" });
      onSaved();
    } catch { toast("Network error", "error"); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Create Exam" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Title</label>
          <select value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            <option>Mid-Term Exam</option><option>Final Term Exam</option><option>Monthly Test</option><option>Quiz</option>
          </select></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Term</label>
          <select value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            <option>Term 1</option><option>Term 2</option><option>Monthly</option>
          </select></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Branch</label>
          <select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            <option value="">-- Select --</option>
            {branches.map((b: any) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Start Date</label>
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" /></div>
          <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">End Date</label>
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" /></div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Create Exam"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}