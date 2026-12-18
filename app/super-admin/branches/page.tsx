"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { PAKISTAN_CITIES } from "@/lib/pakistan-cities";
import {
  Building2, Plus, Search, MapPin, Users, GraduationCap,
  Filter, Loader2, Trash2, Eye,
} from "lucide-react";

interface Branch {
  _id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  principal: string;
  students: number;
  teachers: number;
  attendance: number;
  feeRecovery: number;
}

const stats = [
  { label: "Total Branches", value: "22", icon: Building2, color: "#176B3A", bg: "#EAF3EC" },
  { label: "Active Branches", value: "22", icon: Building2, color: "#176B3A", bg: "#EAF3EC" },
  { label: "Total Students", value: "8,450", icon: GraduationCap, color: "#58236F", bg: "#F1EAF5" },
  { label: "Total Teachers", value: "386", icon: Users, color: "#941E36", bg: "#F8EBEF" },
];

export default function BranchesPage() {
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  // Unique cities from existing branches
  const availableCities = useMemo(() => {
    return Array.from(new Set(branches.map((b) => b.city))).sort();
  }, [branches]);

  const fetchBranches = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (cityFilter !== "All") params.set("city", cityFilter);

      const res = await fetch(`/api/branches?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        toast(data.error || "Failed to load branches", "error");
        return;
      }
      setBranches(data.data || []);
    } catch {
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }, [search, cityFilter]);

  useEffect(() => {
    const t = setTimeout(fetchBranches, 300);
    return () => clearTimeout(t);
  }, [fetchBranches]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete branch "${name}"?`)) return;
    try {
      const res = await fetch(`/api/branches/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Delete failed", "error");
        return;
      }
      toast("Branch deleted");
      fetchBranches();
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
              NETWORK
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">
              Branches Management
            </h2>
            <p className="mt-1 text-sm text-[#89958B]">
              Manage all school branches across the network.
            </p>
          </div>

          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#135A30]"
          >
            <Plus size={17} /> Add New Branch
          </button>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <article
                key={s.label}
                className="rounded-xl border border-[#E5EDE5] bg-white p-5 shadow-sm"
              >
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
                placeholder="Search branch name, code, city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9AA69C]"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none"
              >
                <option value="All">All Cities</option>
                {availableCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading branches…
              </div>
            ) : branches.length === 0 ? (
              <div className="p-12 text-center">
                <Building2 size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">
                  No branches found
                </p>
                <p className="mt-1 text-xs text-[#849187]">
                  {search || cityFilter !== "All"
                    ? "Try adjusting your filters"
                    : "Add your first branch to get started"}
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Branch</th>
                    <th className="px-5 py-4 font-semibold">Principal</th>
                    <th className="px-5 py-4 font-semibold">Students</th>
                    <th className="px-5 py-4 font-semibold">Teachers</th>
                    <th className="px-5 py-4 font-semibold">Attendance</th>
                    <th className="px-5 py-4 font-semibold">Fee Recovery</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((b) => (
                    <tr
                      key={b._id}
                      onClick={() => router.push(`/super-admin/branches/${b._id}`)}
                      className="cursor-pointer border-t border-[#E8EEE8] hover:bg-[#FAFCFA]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#26372B]">{b.name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#89958B]">
                          <MapPin size={12} /> {b.city} · {b.code}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-[#58665B]">{b.principal}</td>
                      <td className="px-5 py-4 font-medium text-[#26372B]">{b.students}</td>
                      <td className="px-5 py-4 text-[#58665B]">{b.teachers}</td>
                      <td className="px-5 py-4 font-medium text-[#176B3A]">{b.attendance}%</td>
                      <td className="px-5 py-4 font-medium text-[#B0832E]">{b.feeRecovery}%</td>
                      <td className="px-5 py-4">
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => router.push(`/super-admin/branches/${b._id}`)}
                            className="rounded-lg p-1.5 text-[#89958B] hover:bg-[#F0F3EF]"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(b._id, b.name)}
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

          {!loading && branches.length > 0 && (
            <div className="border-t border-[#E8EEE8] px-5 py-4 text-xs text-[#89958B]">
              Showing {branches.length} branches
            </div>
          )}
        </section>

        <AddBranchDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSaved={() => {
            setAddOpen(false);
            fetchBranches();
          }}
        />
      </div>
    </DashboardLayout>
  );
}

/* ============ ADD BRANCH DIALOG ============ */
function AddBranchDialog({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    code: "", name: "", city: "Lahore", address: "",
    phone: "", email: "", principal: "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!form.code.trim()) errs.code = "Code required";
    if (!form.name.trim()) errs.name = "Name required";
    if (!form.address.trim()) errs.address = "Address required";

    // Flexible phone validation (10-13 digits)
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      errs.phone = "Enter valid phone (e.g. 042-35123456)";
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Invalid email";
    if (!form.principal.trim()) errs.principal = "Principal required";

    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Create failed", "error");
        return;
      }
      toast("Branch created successfully");
      setForm({ code: "", name: "", city: "Lahore", address: "", phone: "", email: "", principal: "" });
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
      title="Add New Branch"
      description="Enter branch details below"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Branch Code" value={form.code} onChange={(v) => setForm({ ...form, code: v })} error={errors.code} placeholder="BR-006" />
          <Field label="Branch Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={errors.name} placeholder="West Campus" />
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">City</label>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
            >
              {PAKISTAN_CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={errors.phone} placeholder="042-35123456" />
          <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} placeholder="west@alaqsa.edu.pk" />
          <Field label="Principal" value={form.principal} onChange={(v) => setForm({ ...form, principal: v })} error={errors.principal} placeholder="Mr. John Doe" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Address</label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House, street, area"
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A] ${errors.address ? "border-[#941E36]" : "border-[#E3EAE3]"}`}
          />
          {errors.address && <p className="mt-1 text-[11px] text-[#941E36]">{errors.address}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium text-[#526256] hover:bg-[#F7FAF7]">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Create Branch"}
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
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A] ${error ? "border-[#941E36]" : "border-[#E3EAE3]"}`}
      />
      {error && <p className="mt-1 text-[11px] text-[#941E36]">{error}</p>}
    </div>
  );
}