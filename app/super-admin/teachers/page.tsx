"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import {
  Users, UserPlus, Search, Filter, Eye, Trash2,
  BookOpen, Award, Clock, Download, Loader2,
  ChevronLeft, ChevronRight,
} from "lucide-react";

interface Teacher {
  _id: string;
  empId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  qualification: string;
  experience: string;
  attendance: number;
  status: "Active" | "On Leave" | "Inactive";
  branchId: { _id: string; name: string; code: string };
}

interface Branch {
  _id: string;
  name: string;
  code: string;
}

const stats = [
  { label: "Total Teachers", value: "386", icon: Users, color: "#176B3A", bg: "#EAF3EC" },
  { label: "Active Teachers", value: "372", icon: Award, color: "#176B3A", bg: "#EAF3EC" },
  { label: "On Leave Today", value: "14", icon: Clock, color: "#B0832E", bg: "#FBF3E3" },
  { label: "Avg. Attendance", value: "96.2%", icon: BookOpen, color: "#58236F", bg: "#F1EAF5" },
];

export default function TeachersPage() {
  const router = useRouter();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    fetch("/api/branches?limit=100")
      .then((r) => r.json())
      .then((d) => setBranches(d.data || []))
      .catch(() => {});
  }, []);

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search) params.set("search", search);
      if (branchFilter !== "All") params.set("branchId", branchFilter);

      const res = await fetch(`/api/teachers?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        toast(data.error || "Failed to load teachers", "error");
        return;
      }
      setTeachers(data.data || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch {
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, branchFilter]);

  useEffect(() => {
    const t = setTimeout(fetchTeachers, 300);
    return () => clearTimeout(t);
  }, [fetchTeachers]);

  useEffect(() => {
    setPage(1);
  }, [search, branchFilter]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete teacher "${name}"?`)) return;
    try {
      const res = await fetch(`/api/teachers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Delete failed", "error");
        return;
      }
      toast("Teacher deleted");
      fetchTeachers();
    } catch {
      toast("Network error", "error");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">
              ACADEMICS
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">
              Teachers Management
            </h2>
            <p className="mt-1 text-sm text-[#89958B]">
              Manage teaching staff across all branches.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => toast("Export coming soon", "info")}
              className="flex items-center gap-2 rounded-lg border border-[#E3EAE3] bg-white px-4 py-2.5 text-sm font-medium text-[#58665B] hover:bg-[#F7F9F6]"
            >
              <Download size={16} /> Export
            </button>
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]"
            >
              <UserPlus size={16} /> Add Teacher
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.label} className="rounded-xl border border-[#E5EDE5] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#718075]">{s.label}</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#26372B]">{s.value}</h3>
                  </div>
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ backgroundColor: s.bg, color: s.color }}
                  >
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
                placeholder="Search teacher, subject, ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9AA69C]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none"
              >
                <option value="All">All Branches</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading teachers…
              </div>
            ) : teachers.length === 0 ? (
              <div className="p-12 text-center">
                <Users size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No teachers found</p>
                <p className="mt-1 text-xs text-[#849187]">
                  {search || branchFilter !== "All"
                    ? "Try adjusting your filters"
                    : "Add your first teacher to get started"}
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Teacher</th>
                    <th className="px-5 py-4 font-semibold">Subject</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Qualification</th>
                    <th className="px-5 py-4 font-semibold">Experience</th>
                    <th className="px-5 py-4 font-semibold">Attendance</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t) => (
                    <tr
                      key={t._id}
                      onClick={() => router.push(`/super-admin/teachers/${t._id}`)}
                      className="cursor-pointer border-t border-[#E8EEE8] hover:bg-[#FAFCFA]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#58236F] text-xs font-bold text-white">
                            {t.name.split(" ").slice(-1)[0].charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-[#26372B]">{t.name}</p>
                            <p className="text-xs text-[#89958B]">{t.empId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">{t.subject}</td>
                      <td className="px-5 py-4 text-[#58665B]">
                        {t.branchId?.name || "—"}
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">{t.qualification}</td>
                      <td className="px-5 py-4 text-[#58665B]">{t.experience}</td>
                      <td className="px-5 py-4 font-medium text-[#176B3A]">
                        {t.attendance}%
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            t.status === "Active"
                              ? "bg-[#EAF3EC] text-[#176B3A]"
                              : t.status === "On Leave"
                              ? "bg-[#FBF3E3] text-[#B0832E]"
                              : "bg-[#F8EBEF] text-[#941E36]"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => router.push(`/super-admin/teachers/${t._id}`)}
                            className="rounded-lg p-1.5 text-[#89958B] hover:bg-[#F0F3EF]"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(t._id, t.name)}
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

          {!loading && teachers.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E8EEE8] px-5 py-4 sm:flex-row">
              <p className="text-xs text-[#89958B]">
                Showing {teachers.length} of {total} teachers
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1 rounded-md border border-[#E3EAE3] px-3 py-1.5 text-xs font-medium text-[#526256] hover:bg-[#F7F9F6] disabled:opacity-50"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <span className="px-3 py-1.5 text-xs font-semibold text-[#176B3A]">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="flex items-center gap-1 rounded-md border border-[#E3EAE3] px-3 py-1.5 text-xs font-medium text-[#526256] hover:bg-[#F7F9F6] disabled:opacity-50"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>

        <AddTeacherDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          branches={branches}
          onSaved={() => {
            setAddOpen(false);
            fetchTeachers();
          }}
        />
      </div>
    </DashboardLayout>
  );
}

/* ============ ADD TEACHER DIALOG ============ */
function AddTeacherDialog({
  open,
  onClose,
  onSaved,
  branches,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  branches: Branch[];
}) {
  const [form, setForm] = useState({
    empId: "",
    name: "",
    email: "",
    phone: "",
    subject: "",
    qualification: "",
    experience: "",
    branchId: "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.empId.trim()) errs.empId = "Employee ID required";
    if (!form.name.trim()) errs.name = "Name required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Invalid email";
    if (!/^\d{4}-\d{7}$/.test(form.phone)) errs.phone = "Format: 0300-1234567";
    if (!form.subject.trim()) errs.subject = "Subject required";
    if (!form.qualification.trim()) errs.qualification = "Qualification required";
    if (!form.experience.trim()) errs.experience = "Experience required";
    if (!form.branchId) errs.branchId = "Select a branch";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Create failed", "error");
        return;
      }
      toast("Teacher added successfully");
      setForm({
        empId: "", name: "", email: "", phone: "",
        subject: "", qualification: "", experience: "", branchId: "",
      });
      onSaved();
    } catch {
      toast("Network error", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add New Teacher"
      description="Enter teacher details below"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            label="Employee ID"
            value={form.empId}
            onChange={(v) => setForm({ ...form, empId: v })}
            error={errors.empId}
            placeholder="TCH-006"
          />
          <Field
            label="Full Name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            error={errors.name}
            placeholder="Mr. Ahmed Khan"
          />
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
            error={errors.email}
            placeholder="ahmed@alaqsa.edu.pk"
          />
          <Field
            label="Phone"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
            error={errors.phone}
            placeholder="0300-2234567"
          />
          <Field
            label="Subject"
            value={form.subject}
            onChange={(v) => setForm({ ...form, subject: v })}
            error={errors.subject}
            placeholder="Mathematics"
          />
          <Field
            label="Qualification"
            value={form.qualification}
            onChange={(v) => setForm({ ...form, qualification: v })}
            error={errors.qualification}
            placeholder="M.Sc Mathematics"
          />
          <Field
            label="Experience"
            value={form.experience}
            onChange={(v) => setForm({ ...form, experience: v })}
            error={errors.experience}
            placeholder="10 years"
          />
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
              Branch
            </label>
            <select
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A] ${
                errors.branchId ? "border-[#941E36]" : "border-[#E3EAE3]"
              }`}
            >
              <option value="">-- Select Branch --</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
            {errors.branchId && (
              <p className="mt-1 text-[11px] text-[#941E36]">{errors.branchId}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium text-[#526256] hover:bg-[#F7FAF7]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Add Teacher"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function Field({
  label, value, onChange, error, placeholder, type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A] ${
          error ? "border-[#941E36]" : "border-[#E3EAE3]"
        }`}
      />
      {error && <p className="mt-1 text-[11px] text-[#941E36]">{error}</p>}
    </div>
  );
}