"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Banknote, Plus, Search, Filter, Loader2, Trash2 } from "lucide-react";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (methodFilter !== "All") params.set("method", methodFilter);
      const res = await fetch(`/api/payments?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setPayments(data.data || []);
    } catch { toast("Network error", "error"); }
    finally { setLoading(false); }
  }, [search, methodFilter]);

  useEffect(() => {
    fetch("/api/students?limit=200").then((r) => r.json()).then((d) => setStudents(d.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchPayments, 300);
    return () => clearTimeout(t);
  }, [fetchPayments]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment?")) return;
    const res = await fetch(`/api/payments/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Deleted"); fetchPayments(); }
  };

  const total = payments.reduce((s, p) => s + p.amount, 0);
  const successCount = payments.filter((p) => p.status === "SUCCESS").length;

  const stats = [
    { label: "Total Payments", value: payments.length, icon: Banknote, color: "#176B3A", bg: "#EAF3EC" },
    { label: "Total Amount", value: `Rs. ${total.toLocaleString()}`, icon: Banknote, color: "#176B3A", bg: "#EAF3EC" },
    { label: "Successful", value: successCount, icon: Banknote, color: "#58236F", bg: "#F1EAF5" },
    { label: "Failed", value: payments.filter((p) => p.status === "FAILED").length, icon: Banknote, color: "#941E36", bg: "#F8E9ED" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">FINANCE</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">Payments</h2>
            <p className="mt-1 text-sm text-[#89958B]">Track all fee payment transactions.</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]">
            <Plus size={16} /> Record Payment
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
              <input type="search" placeholder="Search student or receipt…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none">
                <option value="All">All Methods</option>
                <option value="Cash">Cash</option>
                <option value="Bank">Bank</option>
                <option value="Online">Online</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading payments…
              </div>
            ) : payments.length === 0 ? (
              <div className="p-12 text-center">
                <Banknote size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No payments yet</p>
              </div>
            ) : (
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Receipt</th>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Method</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-[#176B3A]">{p.receiptNo}</td>
                      <td className="px-5 py-4 font-semibold text-[#26372B]">{p.studentId?.name || "—"}</td>
                      <td className="px-5 py-4 text-[#526256]">{p.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 font-semibold text-[#26372B]">Rs. {p.amount.toLocaleString()}</td>
                      <td className="px-5 py-4 text-[#526256]">{p.method}</td>
                      <td className="px-5 py-4 text-xs text-[#526256]">{new Date(p.date).toLocaleDateString()}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          p.status === "SUCCESS" ? "bg-[#EAF3EC] text-[#176B3A]" :
                          p.status === "PENDING" ? "bg-[#FBF3E4] text-[#9A6A16]" :
                          "bg-[#F8E9ED] text-[#941E36]"
                        }`}>{p.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => handleDelete(p._id)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]">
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

        <AddPaymentDialog open={addOpen} onClose={() => setAddOpen(false)} students={students} onSaved={() => { setAddOpen(false); fetchPayments(); }} />
      </div>
    </DashboardLayout>
  );
}

function AddPaymentDialog({ open, onClose, onSaved, students }: any) {
  const [form, setForm] = useState({ studentId: "", amount: 8500, method: "Cash", status: "SUCCESS" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s: any) => s._id === form.studentId);
    if (!student) { toast("Select a student", "error"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: form.studentId,
          branchId: student.branchId?._id || student.branchId,
          amount: form.amount,
          method: form.method,
          status: form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Failed", "error"); return; }
      toast("Payment recorded");
      setForm({ studentId: "", amount: 8500, method: "Cash", status: "SUCCESS" });
      onSaved();
    } catch { toast("Network error", "error"); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Record Payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Student</label>
          <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            <option value="">-- Select student --</option>
            {students.map((s: any) => <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>)}
          </select></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Amount (Rs.)</label>
          <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Method</label>
            <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
              <option>Cash</option><option>Bank</option><option>Online</option>
            </select></div>
          <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
              <option>SUCCESS</option><option>PENDING</option><option>FAILED</option>
            </select></div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Record Payment"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}