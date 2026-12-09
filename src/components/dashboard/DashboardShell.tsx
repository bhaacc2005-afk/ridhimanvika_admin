"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  CalendarClock,
  FileText,
  MapPin,
  BarChart3,
  UserCog,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { UserProfile, UserRole } from "@/lib/types";

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  href: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  roles?: UserRole[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: "Workforce Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Employees", href: "/dashboard/employees", icon: Users },
      { label: "Departments", href: "/dashboard/departments", icon: Building2 },
    ],
  },
  {
    title: "Attendance & Operations",
    items: [
      { label: "Attendance", href: "/dashboard/attendance", icon: CalendarCheck },
      { label: "Leave Management", href: "/dashboard/leaves", icon: CalendarClock },
      { label: "Project & Sites", href: "/dashboard/sites", icon: MapPin },
      { label: "Documents", href: "/dashboard/documents", icon: FileText },
    ],
  },
  {
    title: "Insights & Admin",
    items: [
      { label: "Reports & Analytics", href: "/dashboard/reports", icon: BarChart3 },
      {
        label: "User Management",
        href: "/dashboard/users",
        icon: UserCog,
        roles: ["admin", "hr_manager"],
      },
      {
        label: "Company Settings",
        href: "/dashboard/settings",
        icon: Settings,
        roles: ["admin", "hr_manager"],
      },
    ],
  },
];

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard Overview",
  "/dashboard/employees": "Employee Directory",
  "/dashboard/employees/new": "Add Employee",
  "/dashboard/departments": "Departments",
  "/dashboard/attendance": "Attendance Register",
  "/dashboard/leaves": "Leave Management",
  "/dashboard/sites": "Project & Site Assignments",
  "/dashboard/documents": "Employee Documents",
  "/dashboard/reports": "Reports & Analytics",
  "/dashboard/users": "User Management",
  "/dashboard/settings": "Company Settings",
};

interface DashboardShellProps {
  profile: UserProfile;
  companyName: string;
  notifications: NotificationItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  profile,
  companyName,
  notifications,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState<{
    type: "mobile" | "notif" | "profile";
    path: string;
  } | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const mobileOpen = openMenu?.type === "mobile" && openMenu.path === pathname;
  const notifOpen = openMenu?.type === "notif" && openMenu.path === pathname;
  const profileOpen = openMenu?.type === "profile" && openMenu.path === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isNavActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href);

  const getPageTitle = () => {
    if (routeTitles[pathname]) return routeTitles[pathname];
    if (pathname.includes("/employees/") && pathname.endsWith("/edit")) {
      return "Edit Employee";
    }
    if (pathname.startsWith("/dashboard/employees/")) {
      return "Employee Profile";
    }
    return "Dashboard";
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarLinks = () => (
    <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
      {navSections.map((section) => {
        const visibleItems = section.items.filter(
          (item) => !item.roles || item.roles.includes(profile.role)
        );
        if (visibleItems.length === 0) return null;

        return (
          <div key={section.title}>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#B99656]">
              {section.title}
            </p>
            <ul className="space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-all duration-200",
                        active
                          ? "bg-white/10 text-white font-semibold border-l-4 border-[#B99656] pl-2"
                          : "text-gray-300 font-medium hover:bg-[#1C3A5C] hover:text-white"
                      )}
                    >
                      <Icon
                        size={17}
                        className={active ? "text-[#B99656]" : "text-gray-400"}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F6F7]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-[#142B45] text-white z-40 border-r border-[#1C3A5C]">
        <div className="h-[3px] bg-[#B99656] shrink-0" />
        <div className="px-5 py-5 border-b border-white/10">
          <Link href="/dashboard" className="block group">
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#B99656]">
              Enterprise HR &amp; Operations
            </span>
            <span
              className="block text-sm font-bold tracking-[0.1em] uppercase text-white mt-1 leading-snug group-hover:text-[#D4B176] transition-colors"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              M/S {companyName}
            </span>
          </Link>
        </div>

        {renderSidebarLinks()}

        <div className="p-4 border-t border-white/10 bg-[#102237]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#B99656] text-[#142B45] font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {profile.full_name}
              </p>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider truncate">
                {profile.role.replace("_", " ")}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-68 min-w-0">
        {/* Top Navigation Bar */}
        <header
          className={cn(
            "sticky top-0 z-30 bg-white border-b border-[#E5E7EB] transition-shadow duration-200",
            scrolled && "shadow-sm"
          )}
        >
          <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setOpenMenu({ type: "mobile", path: pathname })}
                className="lg:hidden p-2 -ml-2 text-[#142B45] hover:bg-[#142B45]/5 rounded transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu size={22} />
              </button>

              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  <span className="text-[#B99656]">M/S Ridhimanvika</span>
                  <ChevronRight size={12} />
                  <span>{getPageTitle()}</span>
                </div>
                <h1
                  className="text-base sm:text-lg font-bold text-[#142B45] truncate"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {getPageTitle()}
                </h1>
              </div>
            </div>

            {/* Right Controls: Notifications + User Menu */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(
                      notifOpen ? null : { type: "notif", path: pathname }
                    )
                  }
                  className="relative p-2 rounded border border-[#E5E7EB] bg-white text-[#142B45] hover:border-[#B99656]/60 hover:bg-[#F5F6F7] transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B99656] text-[#142B45] text-[10px] font-bold flex items-center justify-center">
                      {notifications.length > 9 ? "9+" : notifications.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-[#142B45] text-white flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Operations Alerts
                      </span>
                      <span className="text-[11px] text-[#B99656] font-semibold">
                        {notifications.length} items
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-[#6B7280] text-center">
                          No pending notifications.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={n.href}
                            className="block px-4 py-3 hover:bg-[#F5F6F7] transition-colors"
                          >
                            <p className="text-xs font-semibold text-[#142B45]">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-[#6B7280] mt-0.5 line-clamp-2">
                              {n.subtitle}
                            </p>
                            <p className="text-[10px] text-[#B99656] font-medium mt-1 flex items-center gap-1">
                              <Clock size={10} />
                              {n.time}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(
                      profileOpen ? null : { type: "profile", path: pathname }
                    )
                  }
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded border border-[#E5E7EB] bg-white hover:border-[#B99656]/60 hover:bg-[#F5F6F7] transition-colors"
                >
                  <div className="w-7 h-7 rounded bg-[#142B45] text-[#B99656] text-xs font-bold flex items-center justify-center">
                    {initials}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-bold text-[#142B45] leading-none">
                      {profile.full_name}
                    </p>
                    <p className="text-[10px] text-[#6B7280] mt-0.5 uppercase tracking-wider leading-none">
                      {profile.role.replace("_", " ")}
                    </p>
                  </div>
                  <ChevronDown size={14} className="text-[#6B7280]" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E5E7EB] bg-[#F5F6F7]">
                      <p className="text-xs font-bold text-[#142B45] truncate">
                        {profile.full_name}
                      </p>
                      <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                        {profile.email}
                      </p>
                      <div className="mt-2">
                        <StatusBadge value={profile.role} />
                      </div>
                    </div>
                    <div className="py-1">
                      {(profile.role === "admin" ||
                        profile.role === "hr_manager") && (
                        <Link
                          href="/dashboard/settings"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#343A40] hover:bg-[#F5F6F7] hover:text-[#142B45]"
                        >
                          <Settings size={15} />
                          Company Settings
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 text-left cursor-pointer"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#142B45]/60 backdrop-blur-xs"
              onClick={() => setOpenMenu(null)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-[#142B45] text-white flex flex-col h-full shadow-2xl">
              <div className="h-[3px] bg-[#B99656]" />
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B99656] block">
                    Employee Portal
                  </span>
                  <span
                    className="text-sm font-bold uppercase tracking-[0.1em] text-white"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    M/S {companyName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenMenu(null)}
                  className="p-1.5 text-gray-300 hover:text-white rounded"
                  aria-label="Close navigation"
                >
                  <X size={20} />
                </button>
              </div>
              {renderSidebarLinks()}
              <div className="p-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
