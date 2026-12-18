"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Package, Plus, Loader2, Trash2 } from "lucide-react";

export default function InventoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", category: "Stationery", branchId: "", quantity: 0, unit: "pcs" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/inventory"); const d = await r.json(); if (r.ok) setItems(d.data || []); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch("/api/branches?limit=100").then(r => r.json()).then(d => setBranches(d.data || [])); load(); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.name || !form.branchId) { toast("Fill all", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/inventory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ code: "", name: "", category: "Stationery", branchId: "", quantity: 0, unit: "pcs" }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/inventory/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  const status = (q: number) => q === 0 ? "Out of Stock" : q < 20 ? "Low Stock" : "In Stock";
  const statusColor = (q: number) => q === 0 ? "bg-[#F8E9ED] text-[#941E36]" : q < 20 ? "bg-[#FBF3E4] text-[#9A6A16]" : "bg-[#EAF3EC] text-[#176B3A]";

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex justify-between items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">SERVICES</p>
            <h2 className="text-2xl font-bold">Inventory</h2>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Item
          </button>
        </section>
        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><Package className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No items</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs"><tr><th className="px-5 py-4">Item</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Branch</th><th className="px-5 py-4">Quantity</th><th className="px-5 py-4">Status</th><th></th></tr></thead>
                <tbody>
                  {items.map(i => (
                    <tr key={i._id} className="border-t">
                      <td className="px-5 py-4"><p className="font-semibold">{i.name}</p><p className="text-xs font-mono text-[#849187]">{i.code}</p></td>
                      <td className="px-5 py-4">{i.category}</td>
                      <td className="px-5 py-4">{i.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 font-semibold">{i.quantity} {i.unit}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusColor(i.quantity)}`}>{status(i.quantity)}</span></td>
                      <td className="px-5 py-4"><button onClick={() => del(i._id)} className="text-[#941E36]"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>
        <Dialog open={open} onClose={() => setOpen(false)} title="Add Item" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="INV-009" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  {["Stationery", "Furniture", "Electronics", "Lab", "Sports", "Medical"].map(c => <option key={c}>{c}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Branch</label>
                <select value={form.branchId} onChange={e => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  <option value="">--Select--</option>
                  {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Quantity</label><input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Unit</label>
                <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  {["pcs", "sets", "kits", "boxes"].map(u => <option key={u}>{u}</option>)}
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