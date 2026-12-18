"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { toast } from "@/components/ui/toast";
import {
  Settings, School, CalendarDays, Bell, Wallet, Save, Loader2,
} from "lucide-react";

const tabs = [
  { id: "school", label: "School Info", icon: School },
  { id: "academic", label: "Academic Year", icon: CalendarDays },
  { id: "fee", label: "Fee Structure", icon: Wallet },
  { id: "notifications", label: "Notifications", icon: Bell },
];

interface SettingsData {
  schoolName: string;
  networkName: string;
  phone: string;
  email: string;
  address: string;
  academicSession: string;
  sessionStart: string;
  sessionEnd: string;
  gradingSystem: string;
  feeStructure: {
    class1to5: number;
    class6to8: number;
    class9to10: number;
  };
  notifications: {
    feeReminders: boolean;
    attendanceAlerts: boolean;
    examSchedule: boolean;
    newAdmission: boolean;
    monthlyReports: boolean;
  };
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("school");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SettingsData | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.data) {
          setSettings({
            schoolName: d.data.schoolName || "",
            networkName: d.data.networkName || "",
            phone: d.data.phone || "",
            email: d.data.email || "",
            address: d.data.address || "",
            academicSession: d.data.academicSession || "",
            sessionStart: d.data.sessionStart || "",
            sessionEnd: d.data.sessionEnd || "",
            gradingSystem: d.data.gradingSystem || "Percentage (0-100)",
            feeStructure: d.data.feeStructure || {
              class1to5: 4500, class6to8: 6000, class9to10: 7500,
            },
            notifications: d.data.notifications || {
              feeReminders: true, attendanceAlerts: true, examSchedule: true,
              newAdmission: true, monthlyReports: true,
            },
          });
        }
      })
      .catch(() => toast("Failed to load settings", "error"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Save failed", "error");
        return;
      }
      toast("Settings saved successfully");
    } catch {
      toast("Network error", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center p-20">
          <Loader2 size={20} className="animate-spin text-[#176B3A]" />
          <span className="ml-2 text-sm text-[#849187]">Loading settings…</span>
        </div>
      </DashboardLayout>
    );
  }

  if (!settings) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-[#E5EBE5] bg-white p-12 text-center">
          <p className="text-sm font-medium text-[#526256]">Could not load settings</p>
          <p className="mt-1 text-xs text-[#849187]">Please refresh the page</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#176B3A]">SYSTEM</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#203328] sm:text-3xl">
            Settings
          </h2>
          <p className="mt-1 text-sm text-[#849187]">
            Configure system-wide settings for the ERP.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          <aside className="rounded-xl border border-[#E5EBE5] bg-white p-2">
            <nav className="space-y-1">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#176B3A] text-white"
                        : "text-[#526256] hover:bg-[#EAF3EC] hover:text-[#176B3A]"
                    }`}
                  >
                    <Icon size={16} /> {t.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="rounded-xl border border-[#E5EBE5] bg-white p-6 lg:col-span-3">
            {activeTab === "school" && (
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-[#26372B]">School Information</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <InputField label="School Name" value={settings.schoolName}
                    onChange={(v) => setSettings({ ...settings, schoolName: v })} />
                  <InputField label="Network Name" value={settings.networkName}
                    onChange={(v) => setSettings({ ...settings, networkName: v })} />
                  <InputField label="Phone" value={settings.phone} type="tel"
                    onChange={(v) => setSettings({ ...settings, phone: v })} />
                  <InputField label="Email" value={settings.email} type="email"
                    onChange={(v) => setSettings({ ...settings, email: v })} />
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Address</label>
                    <textarea
                      rows={2}
                      value={settings.address}
                      onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                      className="w-full rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "academic" && (
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-[#26372B]">Academic Year</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <InputField label="Current Session" value={settings.academicSession}
                    onChange={(v) => setSettings({ ...settings, academicSession: v })} />
                  <InputField label="Session Start" value={settings.sessionStart} type="date"
                    onChange={(v) => setSettings({ ...settings, sessionStart: v })} />
                  <InputField label="Session End" value={settings.sessionEnd} type="date"
                    onChange={(v) => setSettings({ ...settings, sessionEnd: v })} />
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#526256]">Grading System</label>
                    <select
                      value={settings.gradingSystem}
                      onChange={(e) => setSettings({ ...settings, gradingSystem: e.target.value })}
                      className="w-full rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
                    >
                      <option>Percentage (0-100)</option>
                      <option>GPA (0-4)</option>
                      <option>Letter Grade</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "fee" && (
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-[#26372B]">Fee Structure</h3>
                <div className="space-y-3">
                  {[
                    { key: "class1to5" as const, label: "Class 1-5" },
                    { key: "class6to8" as const, label: "Class 6-8" },
                    { key: "class9to10" as const, label: "Class 9-10" },
                  ].map((f) => (
                    <div key={f.key} className="flex items-center gap-4 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] p-3">
                      <p className="flex-1 text-sm font-semibold text-[#26372B]">{f.label}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#849187]">Rs.</span>
                        <input
                          type="number"
                          min={0}
                          value={settings.feeStructure[f.key]}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              feeStructure: {
                                ...settings.feeStructure,
                                [f.key]: parseInt(e.target.value) || 0,
                              },
                            })
                          }
                          className="w-32 rounded-lg border border-[#E3EAE3] bg-white px-3 py-1.5 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="space-y-5">
                <h3 className="text-lg font-bold text-[#26372B]">Notifications</h3>
                <div className="space-y-3">
                  {[
                    { key: "feeReminders" as const, label: "Fee payment reminders" },
                    { key: "attendanceAlerts" as const, label: "Attendance alerts" },
                    { key: "examSchedule" as const, label: "Exam schedule notifications" },
                    { key: "newAdmission" as const, label: "New admission alerts" },
                    { key: "monthlyReports" as const, label: "Monthly report summaries" },
                  ].map((n) => (
                    <label
                      key={n.key}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] p-3"
                    >
                      <span className="text-sm text-[#26372B]">{n.label}</span>
                      <input
                        type="checkbox"
                        checked={settings.notifications[n.key]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            notifications: {
                              ...settings.notifications,
                              [n.key]: e.target.checked,
                            },
                          })
                        }
                        className="h-4 w-4 accent-[#176B3A]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end border-t border-[#E8EEE8] pt-5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-[#176B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#12582F] disabled:opacity-70"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ============ HELPER ============ */
function InputField({
  label, value, onChange, type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-[#526256]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 text-sm text-[#26372B] outline-none focus:border-[#176B3A]"
      />
    </div>
  );
}