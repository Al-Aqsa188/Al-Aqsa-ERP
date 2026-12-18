"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { BookOpen, Plus, Search, Loader2, Trash2 } from "lucide-react";

export default function SubjectsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", classes: "1-10", teacher: "", branchId: "", type: "CORE" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search) p.set("search", search);
      const r = await fetch(`/api/subjects?${p}`);
      const d = await r.json();
      if (r.ok) setItems(d.data || []);
    } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetch("/api/branches?limit=100").then(r => r.json()).then(d => setBranches(d.data || [])); }, []);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.name || !form.branchId) { toast("Fill required", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/subjects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ code: "", name: "", classes: "1-10", teacher: "", branchId: "", type: "CORE" }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };

  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/subjects/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
            <h2 className="text-2xl font-bold text-[#26372B]">Subjects</h2>
            <p className="mt-1 text-sm text-[#89958B]">Manage subjects.</p>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Subject
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="border-b border-[#E8EEE8] p-5">
            <div className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 md:max-w-sm">
              <Search size={17} className="text-[#89958B]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><BookOpen className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No subjects</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs">
                  <tr><th className="px-5 py-4">Subject</th><th className="px-5 py-4">Classes</th><th className="px-5 py-4">Teacher</th><th className="px-5 py-4">Branch</th><th className="px-5 py-4">Type</th><th></th></tr>
                </thead>
                <tbody>
                  {items.map((s) => (
                    <tr key={s._id} className="border-t border-[#E8EEE8]">
                      <td className="px-5 py-4"><p className="font-semibold">{s.name}</p><p className="text-xs text-[#849187] font-mono">{s.code}</p></td>
                      <td className="px-5 py-4">{s.classes}</td>
                      <td className="px-5 py-4">{s.teacher}</td>
                      <td className="px-5 py-4">{s.branchId?.name || "—"}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${s.type === "CORE" ? "bg-[#EAF3EC] text-[#176B3A]" : "bg-[#FBF3E4] text-[#9A6A16]"}`}>{s.type}</span></td>
                      <td className="px-5 py-4"><button onClick={() => del(s._id)} className="rounded-lg p-1.5 text-[#941E36]"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>

        <Dialog open={open} onClose={() => setOpen(false)} title="Add Subject" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="MTH-01" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Mathematics" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Classes</label><input value={form.classes} onChange={e => setForm({ ...form, classes: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Teacher</label><input value={form.teacher} onChange={e => setForm({ ...form, teacher: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Branch</label>
                <select value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  <option value="">--Select--</option>
                  {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  <option value="CORE">Core</option><option value="ELECTIVE">Elective</option>
                </select></div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                {saving && <Loader2 size={15} className="animate-spin" />}{saving ? "…" : "Add"}
              </button>
            </div>
          </form>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}