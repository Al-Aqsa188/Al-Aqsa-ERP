"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { ShieldCheck, UserPlus, Search, Filter, Trash2, Loader2 } from "lucide-react";

const ROLES = ["SUPER_ADMIN", "BRANCH_ADMIN", "ACCOUNTANT", "TEACHER", "VIEWER"];

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (roleFilter !== "All") params.set("role", roleFilter);
      const res = await fetch(`/api/users?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setUsers(data.data || []);
    } catch { toast("Network error", "error"); }
    finally { setLoading(false); }
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Deactivate user "${name}"?`)) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) { toast("User deactivated"); fetchUsers(); }
    } catch { toast("Network error", "error"); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">SYSTEM</p>
            <h2 className="text-2xl font-bold tracking-tight text-[#26372B]">User Management</h2>
            <p className="mt-1 text-sm text-[#89958B]">Manage system users and permissions.</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#135A30]">
            <UserPlus size={16} /> Add User
          </button>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5EDE5] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#E8EEE8] p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 md:max-w-sm">
              <Search size={17} className="text-[#89958B]" />
              <input type="search" placeholder="Search name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-[#89958B]" />
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm outline-none">
                <option value="All">All Roles</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-[#849187]">
                <Loader2 size={16} className="animate-spin" /> Loading…
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center">
                <ShieldCheck size={32} className="mx-auto text-[#9AA69C]" />
                <p className="mt-3 text-sm font-medium text-[#526256]">No users found</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs text-[#718075]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Last Login</th>
                    <th className="px-5 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-t border-[#E8EEE8] hover:bg-[#FAFCFA]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#176B3A] text-xs font-bold text-white">{u.name?.charAt(0)}</div>
                          <div>
                            <p className="font-semibold text-[#26372B]">{u.name}</p>
                            <p className="text-xs text-[#89958B]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-[#F1EAF5] px-2.5 py-1 text-[10px] font-bold text-[#58236F]">{u.role}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${u.isActive ? "bg-[#EAF3EC] text-[#176B3A]" : "bg-[#F8E9ED] text-[#941E36]"}`}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#58665B]">
                        {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}
                      </td>
                      <td className="px-5 py-4">
                        <button onClick={() => handleDelete(u._id, u.name)} className="rounded-lg p-1.5 text-[#941E36] hover:bg-[#F8E9EB]">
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

        <AddUserDialog open={addOpen} onClose={() => setAddOpen(false)} onSaved={() => { setAddOpen(false); fetchUsers(); }} />
      </div>
    </DashboardLayout>
  );
}

function AddUserDialog({ open, onClose, onSaved }: any) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "VIEWER" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || form.password.length < 6) {
      toast("Fill all fields (password 6+ chars)", "error"); return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Failed", "error"); return; }
      toast("User created");
      setForm({ name: "", email: "", password: "", role: "VIEWER" });
      onSaved();
    } catch { toast("Network error", "error"); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Add New User" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Full Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ahmed Khan" className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" /></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@alaqsa.edu.pk" className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" /></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Password</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 chars" className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm" /></div>
        <div><label className="mb-1.5 block text-xs font-semibold text-[#526256]">Role</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm">
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select></div>
        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Saving…" : "Add User"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}