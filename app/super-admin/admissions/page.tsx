"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { normalizePakistanPhone } from "@/lib/phone";
import { UserPlus, Search, Filter, CheckCircle2, XCircle, Trash2, Loader2, Phone, Eye } from "lucide-react";

export default function AdmissionsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter !== "All") params.set("status", statusFilter);
      const res = await fetch(`/api/admissions?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setApps(data.data || []);
    } catch { toast("Network error", "error"); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => {
    fetch("/api/branches?limit=100").then((r) => r.json()).then((d) => setBranches(d.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchApps, 300);
    return () => clearTimeout(t);
  }, [fetchApps]);

  const updateStatus = async (id: string, status: string, name: string) => {
    try {
      const res = await fetch(`/api/admissions/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      if (res.ok) { toast(`Application ${status.toLowerCase()}: ${name}`); fetchApps(); }
    } catch { toast("Network error", "error"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete application?")) return;
    const res = await fetch(`/api/admissions/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Deleted"); fetchApps(); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">ACADEMICS</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">Admissions</h2>
            <p className="mt-1 text-sm text-[#89958B]">Review and manage admission applications.</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]">
            <UserPlus size={16} /> New Admission
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#E8EEE8] p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 md:max-w-sm">
              <Search size={17} className="text-[#89958B]" />
              <input type="search" placeholder="Search name, app no, father..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none">
                <option value="All">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading applications…
              </div>
            ) : apps.length === 0 ? (
              <div className="p-12 text-center">
                <UserPlus size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No applications</p>
              </div>
            ) : (
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Application</th>
                    <th className="px-5 py-4 font-semibold">Applicant</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Class</th>
                    <th className="px-5 py-4 font-semibold">Contact</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-[#176B3A]">{a.appNo}</td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#26372B]">{a.name}</p>
                        <p className="text-[11px] text-[#849187]">s/o {a.fatherName}</p>
                      </td>
                      <td className="px-5 py-4 text-[#526256]">{a.branchId?.name || "—"}</td>
                      <td className="px-5 py-4 text-[#526256]">{a.classApplied}</td>
                      <td className="px-5 py-4 text-xs text-[#526256]">
                        <span className="flex items-center gap-1"><Phone size={11} /> {a.phone}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          a.status === "APPROVED" ? "bg-[#EAF3EC] text-[#176B3A]" :
                          a.status === "PENDING" ? "bg-[#FBF3E4] text-[#9A6A16]" :
                          "bg-[#F8E9ED] text-[#941E36]"
                        }`}>{a.status}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1">
                          {a.status === "PENDING" && (
                            <>
                              <button onClick={() => updateStatus(a._id, "APPROVED", a.name)} className="rounded-lg p-1.5 text-[#176B3A] hover:bg-[#EAF3EC]" title="Approve">
                                <CheckCircle2 size={16} />
                              </button>
                              <button onClick={() => updateStatus(a._id, "REJECTED", a.name)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9ED]" title="Reject">
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                          <button onClick={() => handleDelete(a._id)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]" title="Delete">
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

        <AddAdmissionDialog open={addOpen} onClose={() => setAddOpen(false)} branches={branches} onSaved={() => { setAddOpen(false); fetchApps(); }} />
      </div>
    </DashboardLayout>
  );
}

function AddAdmissionDialog({ open, onClose, onSaved, branches }: any) {
  const [form, setForm] = useState({ name: "", fatherName: "", branchId: "", classApplied: "Class 1", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Required";
    if (!form.fatherName.trim()) errs.fatherName = "Required";
    if (!form.branchId) errs.branchId = "Select branch";
    if (!form.phone.trim() || !normalizePakistanPhone(form.phone)) errs.phone = "Invalid phone";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await fetch("/api/admissions", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Failed", "error"); return; }
      toast("Application submitted");
      setForm({ name: "", fatherName: "", branchId: "", classApplied: "Class 1", phone: "", address: "" });
      onSaved();
    } catch { toast("Network error", "error"); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} title="New Admission Application" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ahmed Raza" className={`w-full rounded-lg border bg-white px-3 py-2 text-sm ${errors.name ? "border-[#941E36]" : "border-[#E3EAE3]"}`} />
            {errors.name && <p className="mt-1 text-[11px] text-[#941E36]">{errors.name}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Father Name</label>
            <input value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} placeholder="Muhammad Raza" className={`w-full rounded-lg border bg-white px-3 py-2 text-sm ${errors.fatherName ? "border-[#941E36]" : "border-[#E3EAE3]"}`} />
            {errors.fatherName && <p className="mt-1 text-[11px] text-[#941E36]">{errors.fatherName}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Branch</label>
            <select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} className={`w-full rounded-lg border bg-white px-3 py-2 text-sm ${errors.branchId ? "border-[#941E36]" : "border-[#E3EAE3]"}`}>
              <option value="">-- Select --</option>
              {branches.map((b: any) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
            {errors.branchId && <p className="mt-1 text-[11px] text-[#941E36]">{errors.branchId}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Class Applied</label>
            <select value={form.classApplied} onChange={(e) => setForm({ ...form, classApplied: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
              {Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0300-1234567" className={`w-full rounded-lg border bg-white px-3 py-2 text-sm ${errors.phone ? "border-[#941E36]" : "border-[#E3EAE3]"}`} />
            {errors.phone && <p className="mt-1 text-[11px] text-[#941E36]">{errors.phone}</p>}
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Address</label>
          <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" />
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Submit Application"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}