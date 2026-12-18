"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { BookOpen, Plus, Loader2, Trash2 } from "lucide-react";

export default function IslamicPage() {
  const [items, setItems] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "Nazira Quran", level: "Class 1-3", teacher: "", branchId: "", students: 0 });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/islamic-education"); const d = await r.json(); if (r.ok) setItems(d.data || []); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch("/api/branches?limit=100").then(r => r.json()).then(d => setBranches(d.data || [])); load(); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.teacher || !form.branchId) { toast("Fill fields", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/islamic-education", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ name: "Nazira Quran", level: "Class 1-3", teacher: "", branchId: "", students: 0 }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/islamic-education/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex justify-between items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
            <h2 className="text-2xl font-bold">Islamic Education</h2>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Course
          </button>
        </section>
        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><BookOpen className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No courses</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs"><tr><th className="px-5 py-4">Course</th><th className="px-5 py-4">Level</th><th className="px-5 py-4">Teacher</th><th className="px-5 py-4">Branch</th><th className="px-5 py-4">Students</th><th></th></tr></thead>
                <tbody>
                  {items.map(c => (
                    <tr key={c._id} className="border-t">
                      <td className="px-5 py-4 font-semibold">{c.name}</td>
                      <td className="px-5 py-4">{c.level}</td>
                      <td className="px-5 py-4">{c.teacher}</td>
                      <td className="px-5 py-4">{c.branchId?.name || "—"}</td>
                      <td className="px-5 py-4">{c.students}</td>
                      <td className="px-5 py-4"><button onClick={() => del(c._id)} className="text-[#941E36]"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>
        <Dialog open={open} onClose={() => setOpen(false)} title="Add Islamic Course" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Name</label>
                <select value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  {["Nazira Quran", "Hifz Program", "Tajweed", "Hadith Studies", "Fiqh", "Seerah"].map(n => <option key={n}>{n}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Level</label>
                <input value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Teacher</label>
                <input value={form.teacher} onChange={e => setForm({ ...form, teacher: e.target.value })} placeholder="Qari..." className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Branch</label>
                <select value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  <option value="">--Select--</option>
                  {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select></div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">{saving ? "…" : "Add"}</button>
            </div>
          </form>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}