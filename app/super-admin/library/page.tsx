"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import { Dialog } from "@/components/ui/dialog";
import { Library, Plus, Loader2, Trash2 } from "lucide-react";

export default function LibraryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ isbn: "", title: "", author: "", category: "Textbook", copies: 1, available: 1 });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch("/api/library"); const d = await r.json(); if (r.ok) setItems(d.data || []); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.isbn || !form.title || !form.author) { toast("Fill all", "error"); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/library", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { toast(d.error, "error"); return; }
      toast("Added"); setOpen(false); setForm({ isbn: "", title: "", author: "", category: "Textbook", copies: 1, available: 1 }); load();
    } catch { toast("Error", "error"); } finally { setSaving(false); }
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/library/${id}`, { method: "DELETE" }); toast("Deleted"); load(); };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section className="flex justify-between items-center">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#176B3A]">SERVICES</p>
            <h2 className="text-2xl font-bold">Library</h2>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2.5 text-sm font-semibold text-white">
            <Plus size={16} /> Add Book
          </button>
        </section>
        <section className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            {loading ? <div className="p-12 text-center"><Loader2 className="mx-auto animate-spin" /></div> :
              items.length === 0 ? <div className="p-12 text-center"><Library className="mx-auto text-[#9AA69C]" /><p className="mt-3 text-sm">No books</p></div> :
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F6] text-xs"><tr><th className="px-5 py-4">Book</th><th className="px-5 py-4">Author</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Copies</th><th className="px-5 py-4">Available</th><th></th></tr></thead>
                <tbody>
                  {items.map(b => (
                    <tr key={b._id} className="border-t">
                      <td className="px-5 py-4"><p className="font-semibold">{b.title}</p><p className="text-xs font-mono text-[#849187]">{b.isbn}</p></td>
                      <td className="px-5 py-4">{b.author}</td>
                      <td className="px-5 py-4">{b.category}</td>
                      <td className="px-5 py-4">{b.copies}</td>
                      <td className="px-5 py-4">{b.available}</td>
                      <td className="px-5 py-4"><button onClick={() => del(b._id)} className="text-[#941E36]"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          </div>
        </section>
        <Dialog open={open} onClose={() => setOpen(false)} title="Add Book" size="md">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-semibold mb-1.5">ISBN</label><input value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })} placeholder="978-001" className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Author</label><input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
              <div><label className="block text-xs font-semibold mb-1.5">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                  {["Textbook", "Islamic", "Reference", "Fiction", "Science"].map(c => <option key={c}>{c}</option>)}
                </select></div>
              <div><label className="block text-xs font-semibold mb-1.5">Copies</label><input type="number" value={form.copies} onChange={e => setForm({ ...form, copies: parseInt(e.target.value) || 0, available: parseInt(e.target.value) || 0 })} className="w-full rounded-lg border px-3 py-2 text-sm" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">{saving ? "…" : "Add"}</button>
            </div>
          </form>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}