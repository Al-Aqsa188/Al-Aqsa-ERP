"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Bell, Plus, Search, Filter, Loader2, Trash2, Send } from "lucide-react";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", message: "", target: "All Students", type: "INFO", status: "SENT" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search) p.set("search", search);
      if (statusFilter !== "All") p.set("status", statusFilter);
      const r = await fetch(`/api/notifications?${p}`);
      const d = await r.json();
      if (r.ok) setItems(d.data || []);
    } finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.message) { toast("Title + message", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Sent"); setOpen(false); setForm({ title: "", message: "", target: "All Students", type: "INFO", status: "SENT" }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };

  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/notifications/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">SERVICES</p>
            <h2 className="text-2xl font-bold text-[#26372B]">Notifications</h2>
            <p className="mt-1 text-sm text-[#89958B]">School-wide announcements.</p>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> New Notification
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
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border px-3 py-2 text-sm">
                <option value="All">All</option><option value="SENT">Sent</option><option value="SCHEDULED">Scheduled</option><option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>
          <div className="divide-y divide-[#E8EEE8]">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><Bell className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No notifications</p></div> :
              items.map((n) => (
                <div key={n._id} className="flex items-start gap-4 p-5 hover:bg-[#FAFCFA]">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3EC] text-[#176B3A]"><Bell size={18} /></div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-2 items-center">
                      <p className="font-semibold text-sm">{n.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${n.type === "INFO" ? "bg-[#EAF3EC] text-[#176B3A]" : n.type === "ALERT" ? "bg-[#F8E9ED] text-[#941E36]" : "bg-[#FBF3E4] text-[#9A6A16]"}`}>{n.type}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${n.status === "SENT" ? "bg-[#EAF3EC] text-[#176B3A]" : n.status === "SCHEDULED" ? "bg-[#FBF3E4] text-[#9A6A16]" : "bg-[#EEF2EE] text-[#526256]"}`}>{n.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#849187]">{n.message}</p>
                    <p className="mt-2 text-[11px] text-[#9AA69C]">Target: {n.target} · Sent by: {n.sentBy}</p>
                  </div>
                  <button onClick={() => del(n._id)} className="rounded-lg p-1.5 text-[#941E36]"><Trash2 size={16} /></button>
                </div>
              ))
            }
          </div>
        </section>

        <Dialog open={open} onClose={() => setOpen(false)} title="New Notification" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1.5">Title</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1.5">Message</label>
              <textarea rows={3} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">Target</label>
                <select value={form.target} onChange={e => setForm({ ...form, target: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  {["All Students", "Parents", "Teachers", "All Branches", "Public"].map(t => <option key={t}>{t}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  <option value="INFO">Info</option><option value="ALERT">Alert</option><option value="REMINDER">Reminder</option>
                </select></div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}{saving ? "Sending…" : "Send"}
              </button>
            </div>
          </form>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}