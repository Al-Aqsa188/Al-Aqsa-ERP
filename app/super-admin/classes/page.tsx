"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { School, Plus, Search, Filter, Trash2, Loader2, Users } from "lucide-react";

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [branchFilter, setBranchFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (branchFilter !== "All") params.set("branchId", branchFilter);
      const res = await fetch(`/api/classes?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setClasses(data.data || []);
    } catch {
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }, [branchFilter]);

  useEffect(() => {
    fetch("/api/branches?limit=100").then((r) => r.json()).then((d) => setBranches(d.data || [])).catch(() => {});
  }, []);

  useEffect(() => { fetchClasses(); }, [fetchClasses]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this class?")) return;
    try {
      const res = await fetch(`/api/classes/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Class deleted");
        fetchClasses();
      }
    } catch {
      toast("Network error", "error");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">Classes & Sections</h2>
            <p className="mt-1 text-sm text-[#89958B]">Manage classes and sections across branches.</p>
          </div>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]"
          >
            <Plus size={16} /> Add Class
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#E8EEE8] p-5 md:flex-row md:items-center md:justify-between">
            <h3 className="font-bold text-[#26372B]">All Classes ({classes.length})</h3>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none"
              >
                <option value="All">All Branches</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading…
              </div>
            ) : classes.length === 0 ? (
              <div className="p-12 text-center">
                <School size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No classes found</p>
              </div>
            ) : (
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Class</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Teacher</th>
                    <th className="px-5 py-4 font-semibold">Students</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((c) => (
                    <tr key={c._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4 font-semibold text-[#26372B]">{c.name} - {c.section}</td>
                      <td className="px-5 py-4 text-[#58665B]">{c.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 text-[#58665B]">{c.teacherId?.name || "—"}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF3EC] px-2.5 py-1 text-xs font-semibold text-[#176B3A]">
                          <Users size={11} /> {c.studentCount}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => handleDelete(c._id)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <AddClassDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          branches={branches}
          onSaved={() => { setAddOpen(false); fetchClasses(); }}
        />
      </div>
    </DashboardLayout>
  );
}

function AddClassDialog({ open, onClose, onSaved, branches }: any) {
  const [form, setForm] = useState({ name: "Class 1", section: "A", branchId: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.branchId) { toast("Select a branch", "error"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Failed", "error"); return; }
      toast("Class created");
      setForm({ name: "Class 1", section: "A", branchId: "" });
      onSaved();
    } catch { toast("Network error", "error"); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Add New Class" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Class Name</label>
          <select value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            {Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`).map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Section</label>
          <select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            {["A", "B", "C", "D"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Branch</label>
          <select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            <option value="">-- Select --</option>
            {branches.map((b: any) => <option key={b._id} value={b._id}>{b.name}</option>)}
          </select>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Add Class"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}