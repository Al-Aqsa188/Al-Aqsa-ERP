"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { normalizePakistanPhone } from "@/lib/phone";
import {
  GraduationCap, UserPlus, Search, Filter,
  Users, UserCheck, UserX, Download, Loader2, Eye, Trash2,
  ChevronLeft, ChevronRight,
} from "lucide-react";

interface Student {
  _id: string;
  rollNo: string;
  name: string;
  fatherName: string;
  phone: string;
  guardianPhone?: string;
  section: string;
  branchId: { _id: string; name: string; code: string; city: string };
  classId?: { _id: string; name: string; section: string } | null;
}

interface Branch {
  _id: string;
  name: string;
  code: string;
}

const stats = [
  { label: "Total Students", value: "8,450", icon: GraduationCap, color: "#176B3A", bg: "#EAF3EC" },
  { label: "Active Students", value: "8,120", icon: UserCheck, color: "#176B3A", bg: "#EAF3EC" },
  { label: "Inactive Students", value: "330", icon: UserX, color: "#941E36", bg: "#F8EBEF" },
  { label: "New Admissions (Month)", value: "142", icon: UserPlus, color: "#58236F", bg: "#F1EAF5" },
];

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [addOpen, setAddOpen] = useState(false);

  /* Fetch branches for datalist + filter */
  useEffect(() => {
    fetch("/api/branches?limit=100")
      .then((r) => r.json())
      .then((d) => {
        if (d.data && Array.isArray(d.data)) setBranches(d.data);
      })
      .catch((err) => console.error("Branches fetch failed:", err));
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search) params.set("search", search);
      if (branchFilter !== "All") params.set("branchId", branchFilter);

      const res = await fetch(`/api/students?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        toast(data.error || "Failed to load students", "error");
        return;
      }
      setStudents(data.data || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch {
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, branchFilter]);

  useEffect(() => {
    const t = setTimeout(fetchStudents, 300);
    return () => clearTimeout(t);
  }, [fetchStudents]);

  useEffect(() => {
    setPage(1);
  }, [search, branchFilter]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete student "${name}"?`)) return;
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Delete failed", "error");
        return;
      }
      toast("Student deleted");
      fetchStudents();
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
              Students Directory
            </h2>
            <p className="mt-1 text-sm text-[#89958B]">
              View and manage all students across branches.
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
              <UserPlus size={16} /> Add Student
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
                placeholder="Search by name, roll no, father..."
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
                <Loader2 size={16} className="animate-spin" /> Loading students…
              </div>
            ) : students.length === 0 ? (
              <div className="p-12 text-center">
                <GraduationCap size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No students found</p>
                <p className="mt-1 text-xs text-[#849187]">
                  {search || branchFilter !== "All"
                    ? "Try adjusting your filters"
                    : "Add your first student to get started"}
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Student</th>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Class</th>
                    <th className="px-5 py-4 font-semibold">Guardian Phone</th>
                    <th className="px-5 py-4 font-semibold">Section</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr
                      key={s._id}
                      onClick={() => router.push(`/super-admin/students/${s._id}`)}
                      className="cursor-pointer border-t border-[#E8EEE8] hover:bg-[#FAFCFA]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#176B3A] text-xs font-bold text-white">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-[#26372B]">{s.name}</p>
                            <p className="text-xs text-[#89958B]">
                              {s.rollNo} · s/o {s.fatherName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">
                        {s.branchId?.name || "—"}
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">
                        {s.classId ? `${s.classId.name} - ${s.classId.section}` : "Not assigned"}
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">
                        {s.guardianPhone || s.phone}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-[#EAF3EC] px-2.5 py-1 text-[11px] font-semibold text-[#176B3A]">
                          {s.section}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => router.push(`/super-admin/students/${s._id}`)}
                            className="rounded-lg p-1.5 text-[#89958B] hover:bg-[#F0F3EF]"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(s._id, s.name)}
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

          {!loading && students.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E8EEE8] px-5 py-4 sm:flex-row">
              <p className="text-xs text-[#89958B]">
                Showing {students.length} of {total} students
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

        <AddStudentDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          branches={branches}
          onSaved={() => {
            setAddOpen(false);
            fetchStudents();
            // Refresh branches (in case new branch was created)
            fetch("/api/branches?limit=100")
              .then((r) => r.json())
              .then((d) => { if (d.data && Array.isArray(d.data)) setBranches(d.data); })
              .catch(() => {});
          }}
        />
      </div>
    </DashboardLayout>
  );
}

/* ============ ADD STUDENT DIALOG ============ */
function AddStudentDialog({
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
    rollNo: "",
    name: "",
    fatherName: "",
    phone: "",
    guardianPhone: "",
    address: "",
    branchName: "",
    section: "A",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!form.rollNo.trim()) errs.rollNo = "Roll No required";
    if (!form.name.trim()) errs.name = "Name required";
    if (!form.fatherName.trim()) errs.fatherName = "Father name required";

    if (!form.phone.trim()) errs.phone = "Phone required";
    else if (!normalizePakistanPhone(form.phone)) {
      errs.phone = "Invalid phone (e.g. 0300-1234567)";
    }

    if (form.guardianPhone && !normalizePakistanPhone(form.guardianPhone)) {
      errs.guardianPhone = "Invalid guardian phone";
    }

    if (!form.branchName.trim()) {
      errs.branchName = "Type or select a branch";
    }

    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Create failed", "error");
        return;
      }
      toast("Student added successfully");
      setForm({
        rollNo: "",
        name: "",
        fatherName: "",
        phone: "",
        guardianPhone: "",
        address: "",
        branchName: "",
        section: "A",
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
      title="Add New Student"
      description="Enter student details below"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            label="Roll No"
            value={form.rollNo}
            onChange={(v) => setForm({ ...form, rollNo: v })}
            error={errors.rollNo}
            placeholder="STU-011"
          />
          <Field
            label="Full Name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            error={errors.name}
            placeholder="Muhammad Ali"
          />
          <Field
            label="Father's Name"
            value={form.fatherName}
            onChange={(v) => setForm({ ...form, fatherName: v })}
            error={errors.fatherName}
            placeholder="Abdul Rahman"
          />

          {/* Branch — datalist (type OR select) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
              Branch <span className="font-normal text-[#849187]">(type new or select)</span>
            </label>
            <input
              type="text"
              list="branches-list"
              value={form.branchName}
              onChange={(e) => setForm({ ...form, branchName: e.target.value })}
              placeholder="e.g. Main Campus"
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A] ${
                errors.branchName ? "border-[#941E36]" : "border-[#E3EAE3]"
              }`}
            />
            <datalist id="branches-list">
              {branches.map((b) => (
                <option key={b._id} value={b.name}>
                  {b.name} ({b.code})
                </option>
              ))}
            </datalist>
            {errors.branchName && (
              <p className="mt-1 text-[11px] text-[#941E36]">{errors.branchName}</p>
            )}
            {branches.length === 0 && (
              <p className="mt-1 text-[11px] text-[#849187]">
                No branches found — you can still type a name. It will be created.
              </p>
            )}
          </div>

          <Field
            label="Student Phone"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
            error={errors.phone}
            placeholder="0300-1234567"
          />
          <Field
            label="Guardian Phone"
            value={form.guardianPhone}
            onChange={(v) => setForm({ ...form, guardianPhone: v })}
            error={errors.guardianPhone}
            placeholder="0300-7654321"
          />
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
              Section
            </label>
            <select
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
            >
              {["A", "B", "C", "D"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">
            Address
          </label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House, street, area, city"
            className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
          />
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
            {saving ? "Saving…" : "Add Student"}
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
      <label className="mb-1.5 block text-xs font-semibold text-[#526256]">{label}</label>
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