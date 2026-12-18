"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Wallet, Plus, Search, Filter, Loader2, CheckCircle2, Trash2, Clock, AlertCircle, Printer } from "lucide-react";

export default function FeesPage() {
  const [fees, setFees] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [payFee, setPayFee] = useState<any>(null);
  const [payMethod, setPayMethod] = useState("Cash");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (search) params.set("search", search);
      if (statusFilter !== "All") params.set("status", statusFilter);

      const [feesRes, statsRes] = await Promise.all([
        fetch(`/api/fees?${params.toString()}`),
        fetch("/api/fees/stats"),
      ]);
      const feesData = await feesRes.json();
      const statsData = await statsRes.json();

      if (feesRes.ok) setFees(feesData.data || []);
      if (statsRes.ok) setStats(statsData.data);
    } catch {
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetch("/api/students?limit=200").then((r) => r.json()).then((d) => setStudents(d.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchAll, 300);
    return () => clearTimeout(t);
  }, [fetchAll]);

  const handleMarkPaid = async () => {
    if (!payFee) return;
    try {
      const res = await fetch(`/api/fees/${payFee._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID", method: payMethod }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed", "error");
        return;
      }
      toast(`Payment recorded for ${payFee.studentId?.name}`);
      setPayFee(null);
      fetchAll();
    } catch {
      toast("Network error", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this fee record?")) return;
    try {
      const res = await fetch(`/api/fees/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Fee deleted");
        fetchAll();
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
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">FINANCE</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">Fee Management</h2>
            <p className="mt-1 text-sm text-[#89958B]">Track fee payments and outstanding amounts.</p>
          </div>
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]"
          >
            <Plus size={16} /> Add Fee Record
          </button>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Collected", value: `Rs. ${(stats?.totalCollected || 0).toLocaleString()}`, icon: Wallet, color: "#176B3A", bg: "#EAF3EC" },
            { label: "Paid Records", value: stats?.paid?.count || 0, icon: CheckCircle2, color: "#176B3A", bg: "#EAF3EC" },
            { label: "Pending Amount", value: `Rs. ${(stats?.totalPending || 0).toLocaleString()}`, icon: Clock, color: "#D19A32", bg: "#FBF3E4" },
            { label: "Overdue Count", value: stats?.overdue?.count || 0, icon: AlertCircle, color: "#941E36", bg: "#F8E9ED" },
          ].map((s) => {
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
              <input
                type="search"
                placeholder="Search student name or roll no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9AA69C]"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none"
              >
                <option value="All">All Status</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading fees…
              </div>
            ) : fees.length === 0 ? (
              <div className="p-12 text-center">
                <Wallet size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No fee records found</p>
              </div>
            ) : (
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Class</th>
                    <th className="px-5 py-4 font-semibold">Month</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {fees.map((f) => (
                    <tr key={f._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#26372B]">{f.studentId?.name || "—"}</p>
                        <p className="text-xs text-[#89958B]">{f.studentId?.rollNo || ""}</p>
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">{f.studentId?.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 text-[#58665B]">
                        {f.studentId?.classId ? `${f.studentId.classId.name} - ${f.studentId.classId.section}` : "—"}
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">{f.month}</td>
                      <td className="px-5 py-4 font-semibold text-[#26372B]">Rs. {f.amount.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            f.status === "PAID"
                              ? "bg-[#EAF3EC] text-[#176B3A]"
                              : f.status === "PENDING"
                              ? "bg-[#FBF3E4] text-[#9A6A16]"
                              : "bg-[#F8E9ED] text-[#941E36]"
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1">
                          {f.status !== "PAID" && (
                            <button
                              onClick={() => setPayFee(f)}
                              className="rounded-lg p-1.5 text-[#176B3A] hover:bg-[#EAF3EC]"
                              title="Mark as Paid"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                          )}
                          <button
                            onClick={() => window.print()}
                            className="rounded-lg p-1.5 text-[#89958B] hover:bg-[#F0F3EF]"
                            title="Print"
                          >
                            <Printer size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(f._id)}
                            className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]"
                            title="Delete"
                          >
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

        {/* ADD FEE DIALOG */}
        <AddFeeDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          students={students}
          onSaved={() => {
            setAddOpen(false);
            fetchAll();
          }}
        />

        {/* MARK PAID DIALOG */}
        <Dialog open={!!payFee} onClose={() => setPayFee(null)} title="Record Payment" size="sm">
          {payFee && (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] p-3">
                <p className="text-sm font-semibold text-[#26372B]">{payFee.studentId?.name}</p>
                <p className="text-xs text-[#849187]">{payFee.month} · Rs. {payFee.amount.toLocaleString()}</p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Payment Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none"
                >
                  <option>Cash</option>
                  <option>Bank</option>
                  <option>Online</option>
                  <option>Cheque</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
                <button onClick={() => setPayFee(null)} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium text-[#526256]">
                  Cancel
                </button>
                <button
                  onClick={handleMarkPaid}
                  className="rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F]"
                >
                  Mark as Paid
                </button>
              </div>
            </div>
          )}
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

function AddFeeDialog({
  open, onClose, onSaved, students,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  students: any[];
}) {
  const [form, setForm] = useState({ studentId: "", month: "", amount: 8500, status: "PENDING" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.month) {
      toast("Student and month required", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed", "error");
        return;
      }
      toast("Fee record created");
      setForm({ studentId: "", month: "", amount: 8500, status: "PENDING" });
      onSaved();
    } catch {
      toast("Network error", "error");
    } finally {
      setSaving(false);
    }
  };

  const months = [
    "January 2026", "February 2026", "March 2026", "April 2026",
    "May 2026", "June 2026", "July 2026", "August 2026",
    "September 2026", "October 2026", "November 2026", "December 2026",
  ];

  return (
    <Dialog open={open} onClose={onClose} title="Add Fee Record" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Student</label>
          <select
            value={form.studentId}
            onChange={(e) => setForm({ ...form, studentId: e.target.value })}
            className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="">-- Select student --</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.rollNo})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Month</label>
          <select
            value={form.month}
            onChange={(e) => setForm({ ...form, month: e.target.value })}
            className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="">-- Select month --</option>
            {months.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Amount (Rs.)</label>
          <input
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: parseInt(e.target.value) || 0 })}
            className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium text-[#526256]">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Create Fee"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}