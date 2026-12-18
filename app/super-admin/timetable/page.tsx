"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { CalendarDays, Plus, Loader2, Trash2 } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetablePage() {
  const [items, setItems] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ branchId: "", classId: "", day: "Monday", time: "08:00-09:00", subject: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/timetable"); const d = await r.json(); if (r.ok) setItems(d.data || []); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    fetch("/api/branches?limit=100").then(r => r.json()).then(d => setBranches(d.data || []));
    fetch("/api/classes").then(r => r.json()).then(d => setClasses(d.data || []));
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.branchId || !form.classId || !form.subject) { toast("Fill all", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/timetable", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ branchId: "", classId: "", day: "Monday", time: "08:00-09:00", subject: "" }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/timetable/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex justify-between items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
            <h2 className="text-2xl font-bold">Timetable</h2>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Period
          </button>
        </section>
        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><CalendarDays className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No periods scheduled</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs"><tr><th className="px-5 py-4">Day</th><th className="px-5 py-4">Time</th><th className="px-5 py-4">Subject</th><th className="px-5 py-4">Class</th><th className="px-5 py-4">Branch</th><th></th></tr></thead>
                <tbody>
                  {items.map(t => (
                    <tr key={t._id} className="border-t">
                      <td className="px-5 py-4 font-semibold">{t.day}</td>
                      <td className="px-5 py-4">{t.time}</td>
                      <td className="px-5 py-4">{t.subject}</td>
                      <td className="px-5 py-4">{t.classId ? `${t.classId.name} - ${t.classId.section}` : "—"}</td>
                      <td className="px-5 py-4">{t.branchId?.name || "—"}</td>
                      <td className="px-5 py-4"><button onClick={() => del(t._id)} className="text-[#941E36]"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>
        <Dialog open={open} onClose={() => setOpen(false)} title="Add Period" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1.5">Branch</label>
              <select value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                <option value="">--Select--</option>
                {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select></div>
            <div><label className="block text-xs font-semibold mb-1.5">Class</label>
              <select value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                <option value="">--Select--</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name} - {c.section}</option>)}
              </select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Day</label>
                <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  {DAYS.map(d => <option key={d}>{d}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Time</label>
                <input value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1.5">Subject</label>
              <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Mathematics" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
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