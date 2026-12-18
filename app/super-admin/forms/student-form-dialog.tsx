"use client";

import { useState, useEffect } from "react";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { Loader2, Save } from "lucide-react";

interface StudentFormDialogProps {
  open: boolean;
  onClose: () => void;
  student?: any;
  onSaved?: () => void;
}

export function StudentFormDialog({ open, onClose, student, onSaved }: StudentFormDialogProps) {
  const [form, setForm] = useState({
    name: "", fatherName: "", branch: "Main Campus", className: "Class 1",
    section: "A", phone: "", guardianPhone: "", address: "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (student) setForm({ ...form, ...student });
    else setForm({ name: "", fatherName: "", branch: "Main Campus", className: "Class 1", section: "A", phone: "", guardianPhone: "", address: "" });
  }, [student, open]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name required";
    if (!form.fatherName.trim()) errs.fatherName = "Father name required";
    if (!form.phone.trim()) errs.phone = "Phone required";
    else if (!/^\d{4}-\d{7}$/.test(form.phone)) errs.phone = "Format: 0300-1234567";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast(student ? "Student updated" : "Student added successfully");
      onSaved?.();
      onClose();
    }, 600);
  };

  const field = (label: string, key: keyof typeof form, type = "text", placeholder = "") => (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-[#526256]">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        placeholder={placeholder}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A] ${errors[key] ? "border-[#941E36]" : "border-[#E3EAE3]"}`}
      />
      {errors[key] && <p className="mt-1 text-[11px] text-[#941E36]">{errors[key]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onClose={onClose} title={student ? "Edit Student" : "Add New Student"} description="Fill in the student's details below." size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {field("Full Name", "name", "text", "Muhammad Ali")}
          {field("Father's Name", "fatherName", "text", "Abdul Rahman")}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Branch</label>
            <select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]">
              {["Main Campus", "North Campus", "City Campus", "East Campus", "West Campus", "South Campus"].map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Class</label>
            <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]">
              {Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Section</label>
            <select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]">
              {["A", "B", "C", "D"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          {field("Student Phone", "phone", "tel", "0300-1234567")}
          {field("Guardian Phone", "guardianPhone", "tel", "0300-7654321")}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Address</label>
          <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} placeholder="House, street, area, city" className="w-full rounded-lg border border-[#E3EAE3] bg-white px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]" />
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E8EEE8] pt-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E3EAE3] bg-white px-4 py-2 text-sm font-medium text-[#526256] hover:bg-[#F7FAF7]">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Saving…" : student ? "Update" : "Add Student"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}