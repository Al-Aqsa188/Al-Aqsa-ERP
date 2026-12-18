"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { toast } from "@/components/ui/toast";
import {
  Menu, Search, Bell, ChevronDown, UserRound, Settings, LogOut,
  Building2, GraduationCap, Users, Wallet, ClipboardCheck, Check, X,
} from "lucide-react";

interface TopbarProps {
  onMenuClick: () => void;
}

/* ============ PAGE TITLE MAP ============ */
const pageTitles: Record<string, string> = {
  "/super-admin": "Dashboard Overview",
  "/super-admin/branches": "Branches Management",
  "/super-admin/students": "Students Directory",
  "/super-admin/teachers": "Teachers Management",
  "/super-admin/admissions": "Admissions",
  "/super-admin/classes": "Classes & Sections",
  "/super-admin/subjects": "Subjects",
  "/super-admin/timetable": "Timetable",
  "/super-admin/attendance": "Attendance",
  "/super-admin/examinations": "Examinations",
  "/super-admin/islamic-education": "Islamic Education",
  "/super-admin/fees": "Fee Management",
  "/super-admin/challans": "Fee Challans",
  "/super-admin/payments": "Payments",
  "/super-admin/expenses": "Expenses",
  "/super-admin/transport": "Transport",
  "/super-admin/library": "Library",
  "/super-admin/inventory": "Inventory",
  "/super-admin/notifications": "Notifications",
  "/super-admin/reports": "Reports & Analytics",
  "/super-admin/activities": "Recent Activities",
  "/super-admin/users": "User Management",
  "/super-admin/settings": "Settings",
  "/super-admin/profile": "My Profile",
};

/* ============ SEARCH ITEMS ============ */
const searchItems = [
  { label: "Dashboard", href: "/super-admin", type: "Page", icon: Building2 },
  { label: "Branches", href: "/super-admin/branches", type: "Page", icon: Building2 },
  { label: "Students", href: "/super-admin/students", type: "Page", icon: GraduationCap },
  { label: "Teachers", href: "/super-admin/teachers", type: "Page", icon: Users },
  { label: "Admissions", href: "/super-admin/admissions", type: "Page", icon: GraduationCap },
  { label: "Classes", href: "/super-admin/classes", type: "Page", icon: Building2 },
  { label: "Subjects", href: "/super-admin/subjects", type: "Page", icon: Building2 },
  { label: "Timetable", href: "/super-admin/timetable", type: "Page", icon: Building2 },
  { label: "Attendance", href: "/super-admin/attendance", type: "Page", icon: ClipboardCheck },
  { label: "Examinations", href: "/super-admin/examinations", type: "Page", icon: Building2 },
  { label: "Islamic Education", href: "/super-admin/islamic-education", type: "Page", icon: Building2 },
  { label: "Fee Management", href: "/super-admin/fees", type: "Page", icon: Wallet },
  { label: "Fee Challans", href: "/super-admin/challans", type: "Page", icon: Wallet },
  { label: "Payments", href: "/super-admin/payments", type: "Page", icon: Wallet },
  { label: "Expenses", href: "/super-admin/expenses", type: "Page", icon: Wallet },
  { label: "Transport", href: "/super-admin/transport", type: "Page", icon: Building2 },
  { label: "Library", href: "/super-admin/library", type: "Page", icon: Building2 },
  { label: "Inventory", href: "/super-admin/inventory", type: "Page", icon: Building2 },
  { label: "Notifications", href: "/super-admin/notifications", type: "Page", icon: Bell },
  { label: "Reports", href: "/super-admin/reports", type: "Page", icon: Building2 },
  { label: "Activities", href: "/super-admin/activities", type: "Page", icon: Building2 },
  { label: "Users", href: "/super-admin/users", type: "Page", icon: Users },
  { label: "Settings", href: "/super-admin/settings", type: "Page", icon: Settings },
  { label: "My Profile", href: "/super-admin/profile", type: "Page", icon: UserRound },
];

export default function Topbar({ onMenuClick }: TopbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  /* ---- Dynamic page title ---- */
  const getPageTitle = () => {
    // Exact match first
    if (pageTitles[pathname]) return pageTitles[pathname];
    // Dynamic routes (e.g. /super-admin/branches/[id])
    if (pathname.startsWith("/super-admin/branches/")) return "Branch Details";
    if (pathname.startsWith("/super-admin/students/")) return "Student Details";
    if (pathname.startsWith("/super-admin/teachers/")) return "Teacher Details";
    return "Dashboard Overview";
  };

  /* ---- Fetch profile + notifications ---- */
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => { if (d.data) setUser(d.data); })
      .catch(() => {});

    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => { if (d.data) setNotifications(d.data.slice(0, 5)); })
      .catch(() => {});
  }, [pathname]);

  /* ---- Ctrl+K opens search, Esc closes all ---- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => n.status === "SENT").length;

  const filteredResults = searchQuery.trim()
    ? searchItems.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleSelectResult = (href: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    router.push(href);
  };

  const handleMarkAllRead = () => {
    toast("All notifications marked as read");
    setNotifOpen(false);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("aims-auth");
      setProfileOpen(false);
      toast("Logged out successfully");
      setTimeout(() => router.push("/login"), 400);
    } catch {
      toast("Logout failed", "error");
    }
  };

  const userName = user?.name || "Super Admin";
  const userEmail = user?.email || "admin@alaqsa.edu.pk";
  const userInitial = userName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E3EAE3] bg-white px-4 md:px-7">
      {/* LEFT — menu + dynamic title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#176B3A] hover:bg-[#EAF3EC] lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-[#26372B]">
            {getPageTitle()}
          </h1>
          <p className="hidden truncate text-xs text-[#89958B] sm:block">
            Al Aqsa Islamic Model School · Central Administration
          </p>
        </div>
      </div>

      {/* RIGHT — search + notifications + profile */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* SEARCH */}
        <button
          onClick={() => {
            setSearchOpen(true);
            setTimeout(() => searchInputRef.current?.focus(), 50);
          }}
          className="hidden w-56 items-center gap-2 rounded-lg border border-[#E3EAE3] bg-[#F7F9F6] px-3 py-2 text-left hover:border-[#176B3A] md:flex"
        >
          <Search size={17} className="text-[#89958B]" />
          <span className="flex-1 text-xs text-[#9AA69C]">Search anything...</span>
          <span className="rounded-md border border-[#E3EAE3] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#89958B]">
            ⌘K
          </span>
        </button>

        <button
          onClick={() => setSearchOpen(true)}
          className="rounded-lg border border-[#E3EAE3] p-2.5 text-[#58665B] hover:bg-[#EAF3EC] md:hidden"
          aria-label="Search"
        >
          <Search size={18} />
        </button>

        {/* NOTIFICATIONS */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            className="relative rounded-lg border border-[#E3EAE3] p-2.5 text-[#58665B] hover:bg-[#EAF3EC]"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-[#941E36] px-1 text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full z-20 mt-2 w-[320px] rounded-xl border border-[#E5EBE5] bg-white shadow-xl sm:w-[380px]">
                <div className="flex items-center justify-between border-b border-[#E8EEE8] px-4 py-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#26372B]">Notifications</h3>
                    <p className="text-[11px] text-[#849187]">{notifications.length} total</p>
                  </div>
                  <button
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1 rounded-md bg-[#EAF3EC] px-2 py-1 text-[10px] font-bold text-[#176B3A] hover:bg-[#D8E9DC]"
                  >
                    <Check size={11} /> Mark all read
                  </button>
                </div>

                <div className="max-h-[300px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center">
                      <Bell size={24} className="mx-auto text-[#9AA69C]" />
                      <p className="mt-2 text-xs text-[#849187]">No notifications</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n._id}
                        onClick={() => {
                          setNotifOpen(false);
                          router.push("/super-admin/notifications");
                        }}
                        className="flex w-full gap-3 border-b border-[#F1F4F1] px-4 py-3 text-left hover:bg-[#FAFCFA]"
                      >
                        <div className="mt-1 flex h-2 w-2 shrink-0 items-center justify-center">
                          {n.status === "SENT" && (
                            <span className="h-2 w-2 rounded-full bg-[#176B3A]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#26372B]">{n.title}</p>
                          <p className="mt-0.5 truncate text-[11px] text-[#849187]">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-[#9AA69C]">
                            {n.target} · {n.type}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <Link
                  href="/super-admin/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="block border-t border-[#E8EEE8] px-4 py-3 text-center text-xs font-semibold text-[#176B3A] hover:bg-[#F7FAF7]"
                >
                  View All Notifications
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="hidden h-8 w-px bg-[#E3EAE3] sm:block" />

        {/* PROFILE */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-[#F7F9F6]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#176B3A] text-sm font-bold text-white">
              {userInitial}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-bold text-[#26372B]">{userName}</p>
              <p className="text-[10px] text-[#89958B]">Head Office</p>
            </div>
            <ChevronDown
              size={15}
              className={`hidden text-[#89958B] transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 top-full z-20 mt-2 w-64 rounded-xl border border-[#E5EBE5] bg-white shadow-xl">
                <div className="border-b border-[#E8EEE8] px-4 py-3">
                  <p className="text-sm font-bold text-[#26372B]">{userName}</p>
                  <p className="text-xs text-[#849187]">{userEmail}</p>
                  <span className="mt-2 inline-block rounded-md bg-[#F8E9ED] px-2 py-0.5 text-[10px] font-bold text-[#941E36]">
                    {user?.role?.replace("_", " ") || "Super Admin"}
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    href="/super-admin/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#526256] hover:bg-[#F7FAF7]"
                  >
                    <UserRound size={15} /> My Profile
                  </Link>
                  <Link
                    href="/super-admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#526256] hover:bg-[#F7FAF7]"
                  >
                    <Settings size={15} /> Settings
                  </Link>
                </div>

                <div className="border-t border-[#E8EEE8] py-1">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-[#941E36] hover:bg-[#F8E9ED]"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center p-4 pt-[10vh]">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSearchOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl border border-[#E5EBE5] bg-white shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[#E8EEE8] px-4 py-3">
              <Search size={18} className="text-[#89958B]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages..."
                className="w-full bg-transparent text-sm text-[#26372B] outline-none placeholder:text-[#9AA69C]"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-[#89958B] hover:bg-[#F0F3EF]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {!searchQuery && (
                <div className="p-6 text-center">
                  <p className="text-sm font-medium text-[#526256]">Start typing to search…</p>
                  <p className="mt-1 text-xs text-[#849187]">Try "students", "fees", "profile"</p>
                </div>
              )}

              {searchQuery && filteredResults.length === 0 && (
                <div className="p-6 text-center">
                  <p className="text-sm font-medium text-[#526256]">No results for "{searchQuery}"</p>
                </div>
              )}

              {filteredResults.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectResult(item.href)}
                    className="flex w-full items-center gap-3 border-b border-[#F1F4F1] px-4 py-3 text-left hover:bg-[#FAFCFA]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF3EC] text-[#176B3A]">
                      <Icon size={15} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#26372B]">{item.label}</p>
                      <p className="text-[11px] text-[#849187]">{item.type}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#E8EEE8] bg-[#F7FAF7] px-4 py-2">
              <p className="text-[10px] text-[#849187]">
                <kbd className="rounded border border-[#D3DDD4] bg-white px-1.5 py-0.5 font-mono text-[9px]">Esc</kbd> close ·{" "}
                <kbd className="rounded border border-[#D3DDD4] bg-white px-1.5 py-0.5 font-mono text-[9px]">Ctrl+K</kbd> open
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}