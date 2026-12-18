"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Building2, GraduationCap, Users, UserRound,
  BookOpen, CalendarDays, ClipboardCheck, FileText, Wallet, Receipt,
  Banknote, Bus, Library, Package, Bell, Settings, ShieldCheck,
  BarChart3, ChevronDown, X, School,
} from "lucide-react";

interface SidebarProps {
  onClose?: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}

const navigation: { title: string; items: NavItem[] }[] = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Dashboard", href: "/super-admin", icon: LayoutDashboard },
      { name: "Branches", href: "/super-admin/branches", icon: Building2 },
    ],
  },
  {
    title: "ACADEMIC MANAGEMENT",
    items: [
      { name: "Students", href: "/super-admin/students", icon: GraduationCap },
      { name: "Admissions", href: "/super-admin/admissions", icon: UserRound },
      { name: "Teachers", href: "/super-admin/teachers", icon: Users },
      { name: "Classes & Sections", href: "/super-admin/classes", icon: School },
      { name: "Subjects", href: "/super-admin/subjects", icon: BookOpen },
      { name: "Timetable", href: "/super-admin/timetable", icon: CalendarDays },
      { name: "Attendance", href: "/super-admin/attendance", icon: ClipboardCheck },
      { name: "Examinations", href: "/super-admin/examinations", icon: FileText },
      { name: "Islamic Education", href: "/super-admin/islamic-education", icon: BookOpen },
    ],
  },
  {
    title: "FINANCE & ACCOUNTS",
    items: [
      { name: "Fee Management", href: "/super-admin/fees", icon: Wallet },
      { name: "Fee Challans", href: "/super-admin/challans", icon: Receipt },
      { name: "Payments", href: "/super-admin/payments", icon: Banknote },
      { name: "Expenses", href: "/super-admin/expenses", icon: BarChart3 },
    ],
  },
  {
    title: "SCHOOL SERVICES",
    items: [
      { name: "Transport", href: "/super-admin/transport", icon: Bus },
      { name: "Library", href: "/super-admin/library", icon: Library },
      { name: "Inventory", href: "/super-admin/inventory", icon: Package },
      { name: "Notifications", href: "/super-admin/notifications", icon: Bell },
      { name: "Reports", href: "/super-admin/reports", icon: BarChart3 },
      { name: "Activities", href: "/super-admin/activities", icon: BarChart3 },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { name: "User Management", href: "/super-admin/users", icon: ShieldCheck },
      { name: "Settings", href: "/super-admin/settings", icon: Settings },
    ],
  },
];

const fakeBranches = ["Main Campus", "North Campus", "City Campus", "East Campus"];

export default function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const [branchOpen, setBranchOpen] = useState(false);
  const [currentBranch, setCurrentBranch] = useState("Main Campus");

  return (
    <aside className="flex h-full w-[270px] flex-col border-r border-[#E3EAE3] bg-white">
      {/* BRAND */}
      <div className="flex h-[88px] items-center justify-between border-b border-[#E8EEE8] px-5">
        <Link
          href="/super-admin"
          onClick={onClose}
          className="flex min-w-0 items-center gap-3"
        >
          {/* Logo — responsive size, desktop pe original (72×88px) */}
          <div className="relative flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F7F9F6] sm:h-14 sm:w-16 md:h-16 md:w-20 lg:h-[72px] lg:w-[88px]">
            <Image
              src="/aims-logo.webp"
              alt="AIMS School Logo"
              fill
              sizes="(max-width: 640px) 56px, (max-width: 768px) 64px, (max-width: 1024px) 80px, 88px"
              className="object-contain"
            />
          </div>

          {/* Brand text */}
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-bold tracking-wide text-[#176B3A]">
              AIMS
            </h2>
            <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#718075]">
              School ERP
            </p>
          </div>
        </Link>

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        )}
      </div>

      {/* SCHOOL INFO + BRANCH SWITCHER */}
      <div className="relative mx-4 mt-5 rounded-xl border border-[#E5EDE5] bg-[#F7FAF7] p-3">
        <button onClick={() => setBranchOpen(!branchOpen)} className="flex w-full items-center gap-2 text-left">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#176B3A] text-white">
            <School size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-[#26372B]">Al Aqsa Islamic</p>
            <p className="text-[10px] text-[#718075]">{currentBranch}</p>
          </div>
          <ChevronDown size={15} className={`text-[#718075] transition-transform ${branchOpen ? "rotate-180" : ""}`} />
        </button>

        {branchOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setBranchOpen(false)} />
            <div className="absolute left-3 right-3 top-full z-20 mt-1 rounded-lg border border-[#E5EDE5] bg-white py-1 shadow-lg">
              {fakeBranches.map((b) => (
                <button
                  key={b}
                  onClick={() => { setCurrentBranch(b); setBranchOpen(false); }}
                  className={`block w-full px-3 py-2 text-left text-xs hover:bg-[#F7FAF7] ${currentBranch === b ? "font-semibold text-[#176B3A]" : "text-[#526256]"}`}
                >
                  {b}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-[#E3EAE3] pt-3">
          <span className="text-[11px] text-[#718075]">Total Branches</span>
          <span className="rounded-md bg-[#E5F1E8] px-2 py-1 text-[11px] font-bold text-[#176B3A]">22 Branches</span>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="mt-5 flex-1 space-y-6 overflow-y-auto px-3 pb-5">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-bold tracking-[1.3px] text-[#9AA69C]">{group.title}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/super-admin"
                    ? pathname === "/super-admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-[10px] text-[13px] font-medium transition-all ${isActive
                        ? "bg-[#176B3A] text-white shadow-sm shadow-green-900/10"
                        : "text-[#58665B] hover:bg-[#EAF3EC] hover:text-[#176B3A]"
                      }`}
                  >
                    <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                    <span className="flex-1">{item.name}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#D6A342]" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="border-t border-[#E8EEE8] p-4">
        <div className="rounded-xl bg-[#F7F9F6] p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5EAF0] text-[#941E36]">
              <ShieldCheck size={17} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#26372B]">Head Office</p>
              <p className="text-[10px] text-[#718075]">Central Administration</p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-[10px] text-[#9AA69C]">AIMS School ERP • Version 1.0</p>
      </div>
    </aside>
  );
}