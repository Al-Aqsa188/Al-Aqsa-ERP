"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Receipt, Plus, Filter, Loader2, Trash2, Printer, CheckCircle2 } from "lucide-react";

export default function ChallansPage() {
  const [items, setItems] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ studentId: "", month: "", amount: 8500, dueDate: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (statusFilter !== "All") p.set("status", statusFilter);
      const r = await fetch(`/api/challans?${p}`);
      const d = await r.json();
      if (r.ok) setItems(d.data || []);
    } finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetch("/api/students?limit=200").then(r => r.json()).then(d => setStudents(d.data || [])); }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.month || !form.dueDate) { toast("Fill all", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/challans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Created"); setOpen(false); setForm({ studentId: "", month: "", amount: 8500, dueDate: "" }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };

  const markPaid = async (id: string) => { await fetch(`/api/challans/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "PAID" }) }); toast("Paid"); load(); };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/challans/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">FINANCE</p>
            <h2 className="text-2xl font-bold text-[#26372B]">Fee Challans</h2>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Generate Challan
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="flex justify-between border-b border-[#E8EEE8] p-5">
            <h3 className="font-bold">All Challans ({items.length})</h3>
            <div className="flex items-center gap-2">
              <Filter size={16} />
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-lg border px-3 py-2 text-sm">
                <option value="All">All</option><option value="PAID">Paid</option><option value="PENDING">Pending</option><option value="OVERDUE">Overdue</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><Receipt className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No challans</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs">
                  <tr><th className="px-5 py-4">Challan</th><th className="px-5 py-4">Student</th><th className="px-5 py-4">Branch</th><th className="px-5 py-4">Month</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Due</th><th className="px-5 py-4">Status</th><th></th></tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c._id} className="border-t border-[#E8EEE8]">
                      <td className="px-5 py-4 font-mono text-xs text-[#176B3A]">{c.challanNo}</td>
                      <td className="px-5 py-4 font-semibold">{c.studentId?.name || "—"}</td>
                      <td className="px-5 py-4">{c.branchId?.name || "—"}</td>
                      <td className="px-5 py-4">{c.month}</td>
                      <td className="px-5 py-4 font-semibold">Rs. {c.amount.toLocaleString()}</td>
                      <td className="px-5 py-4 text-xs">{new Date(c.dueDate).toLocaleDateString()}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${c.status === "PAID" ? "bg-[#EAF3EC] text-[#176B3A]" : c.status === "PENDING" ? "bg-[#FBF3E4] text-[#9A6A16]" : "bg-[#F8E9ED] text-[#941E36]"}`}>{c.status}</span></td>
                      <td className="px-5 py-4"><div className="flex gap-1">
                        {c.status !== "PAID" && <button onClick={() => markPaid(c._id)} className="rounded-lg p-1.5 text-[#176B3A]"><CheckCircle2 size={16} /></button>}
                        <button onClick={() => window.print()} className="rounded-lg p-1.5 text-[#89958B]"><Printer size={16} /></button>
                        <button onClick={() => del(c._id)} className="rounded-lg p-1.5 text-[#941E36]"><Trash2 size={16} /></button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>

        <Dialog open={open} onClose={() => setOpen(false)} title="Generate Challan" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1.5">Student</label>
              <select value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                <option value="">--Select--</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>)}
              </select></div>
            <div><label className="block text-xs font-semibold mb-1.5">Month</label>
              <select value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                <option value="">--Select--</option>
                {["January 2026","February 2026","March 2026","April 2026","May 2026","June 2026","July 2026","August 2026","September 2026","October 2026","November 2026","December 2026"].map(m => <option key={m}>{m}</option>)}
              </select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Amount</label>
                <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                {saving && <Loader2 size={15} className="animate-spin" />}{saving ? "…" : "Generate"}
              </button>
            </div>
          </form>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}