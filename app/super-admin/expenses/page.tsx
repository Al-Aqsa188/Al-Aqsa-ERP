"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { BarChart3, Plus, Search, Filter, Loader2, Trash2, CheckCircle2 } from "lucide-react";

export default function ExpensesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ category: "Salaries", description: "", branchId: "", amount: 0 });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search) p.set("search", search);
      if (statusFilter !== "All") p.set("status", statusFilter);
      const r = await fetch(`/api/expenses?${p}`);
      const d = await r.json();
      if (r.ok) setItems(d.data || []);
    } catch { toast("Error", "error"); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { fetch("/api/branches?limit=100").then(r => r.json()).then(d => setBranches(d.data || [])); }, []);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.branchId || !form.description) { toast("Fill fields", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/expenses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ category: "Salaries", description: "", branchId: "", amount: 0 }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };

  const approve = async (id: string) => {
    await fetch(`/api/expenses/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "APPROVED" }) });
    toast("Approved"); load();
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/expenses/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">FINANCE</p>
            <h2 className="text-2xl font-bold text-[#26372B]">Expenses</h2>
            <p className="mt-1 text-sm text-[#89958B]">Track school expenses.</p>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Expense
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#E8EEE8] p-5 md:flex-row md:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 md:max-w-sm">
              <Search size={17} className="text-[#89958B]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-[#E3EAE3] px-3 py-2 text-sm">
                <option value="All">All</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><BarChart3 className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No expenses</p></div> :
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs">
                  <tr><th className="px-5 py-4">Voucher</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Description</th><th className="px-5 py-4">Branch</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Status</th><th></th></tr>
                </thead>
                <tbody>
                  {items.map((x) => (
                    <tr key={x._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4 font-mono text-xs text-[#941E36]">{x.voucherNo}</td>
                      <td className="px-5 py-4 font-semibold">{x.category}</td>
                      <td className="px-5 py-4 text-[#526256]">{x.description}</td>
                      <td className="px-5 py-4 text-[#526256]">{x.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 font-semibold">Rs. {x.amount.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${x.status === "APPROVED" ? "bg-[#EAF3EC] text-[#176B3A]" : x.status === "PENDING" ? "bg-[#FBF3E4] text-[#9A6A16]" : "bg-[#F8E9ED] text-[#941E36]"}`}>{x.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1">
                          {x.status === "PENDING" && <button onClick={() => approve(x._id)} className="rounded-lg p-1.5 text-[#176B3A] hover:bg-[#EAF3EC]"><CheckCircle2 size={16} /></button>}
                          <button onClick={() => del(x._id)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>

        <Dialog open={open} onClose={() => setOpen(false)} title="Add Expense" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div><label className="block text-xs font-semibold text-[#526256] mb-1.5">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                {["Salaries", "Utilities", "Maintenance", "Stationery", "Transport", "Sports", "Books", "Events"].map(c => <option key={c}>{c}</option>)}
              </select></div>
            <div><label className="block text-xs font-semibold text-[#526256] mb-1.5">Description</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold text-[#526256] mb-1.5">Branch</label>
              <select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                <option value="">--Select--</option>
                {branches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select></div>
            <div><label className="block text-xs font-semibold text-[#526256] mb-1.5">Amount</label>
              <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                {saving && <Loader2 size={15} className="animate-spin" />}{saving ? "Saving…" : "Add"}
              </button>
            </div>
          </form>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}