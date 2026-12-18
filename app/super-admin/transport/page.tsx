"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Bus, Plus, Loader2, Trash2 } from "lucide-react";

export default function TransportPage() {
  const [items, setItems] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ routeNo: "", name: "", driver: "", vehicleNo: "", capacity: 40, students: 0, branchId: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/transport"); const d = await r.json(); if (r.ok) setItems(d.data || []); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch("/api/branches?limit=100").then(r => r.json()).then(d => setBranches(d.data || [])); load(); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.routeNo || !form.name || !form.driver || !form.vehicleNo || !form.branchId) { toast("Fill all", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/transport", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ routeNo: "", name: "", driver: "", vehicleNo: "", capacity: 40, students: 0, branchId: "" }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/transport/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex justify-between items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">SERVICES</p>
            <h2 className="text-2xl font-bold">Transport</h2>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Route
          </button>
        </section>
        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><Bus className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No routes</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs"><tr><th className="px-5 py-4">Route</th><th className="px-5 py-4">Driver</th><th className="px-5 py-4">Vehicle</th><th className="px-5 py-4">Students</th><th className="px-5 py-4">Capacity</th><th className="px-5 py-4">Status</th><th></th></tr></thead>
                <tbody>
                  {items.map(r => {
                    const usage = Math.round((r.students / r.capacity) * 100);
                    return (
                      <tr key={r._id} className="border-t">
                        <td className="px-5 py-4"><p className="font-semibold">{r.name}</p><p className="text-xs text-[#849187]">{r.routeNo}</p></td>
                        <td className="px-5 py-4">{r.driver}</td>
                        <td className="px-5 py-4 font-mono text-xs">{r.vehicleNo}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 bg-[#EAF3EC] rounded-full overflow-hidden"><div className="h-full bg-[#176B3A]" style={{ width: `${usage}%` }} /></div>
                            <span className="text-xs">{r.students}/{r.capacity}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">{r.capacity}</td>
                        <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${r.status === "ACTIVE" ? "bg-[#EAF3EC] text-[#176B3A]" : "bg-[#FBF3E4] text-[#9A6A16]"}`}>{r.status}</span></td>
                        <td className="px-5 py-4"><button onClick={() => del(r._id)} className="text-[#941E36]"><Trash2 size={16} /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            }
          </div>
        </section>
        <Dialog open={open} onClose={() => setOpen(false)} title="Add Route" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Route No</label><input value={form.routeNo} onChange={e => setForm({ ...form, routeNo: e.target.value })} placeholder="RT-007" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Town → Campus" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Driver</label><input value={form.driver} onChange={e => setForm({ ...form, driver: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Vehicle No</label><input value={form.vehicleNo} onChange={e => setForm({ ...form, vehicleNo: e.target.value })} placeholder="LEB-1234" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Capacity</label><input type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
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