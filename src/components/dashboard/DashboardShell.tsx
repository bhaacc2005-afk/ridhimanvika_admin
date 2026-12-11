"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, LogOut, Menu, X, ChevronRight, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/lib/types";

interface DashboardShellProps {
  profile: UserProfile;
  children: React.ReactNode;
}

export function DashboardShell({ profile, children }: DashboardShellProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  return (
    <div className="min-h-screen flex bg-[#F5F6F7]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#142B45] text-white z-40 border-r border-[#1C3A5C]">
        <div className="h-[3px] bg-[#B99656] shrink-0" />
        <div className="px-5 py-5 border-b border-white/10">
          <Link href="/dashboard" className="block group">
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#B99656]">
              Admin Staff Portal
            </span>
            <span
              className="block text-sm font-bold tracking-[0.1em] uppercase text-white mt-1 leading-snug group-hover:text-[#D4B176] transition-colors"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              M/S Ridhimanvika Enterprises
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#B99656]">
            Directory
          </p>
          <Link
            href="/dashboard"
            aria-current="page"
            className="flex items-center gap-3 px-3 py-2.5 rounded text-sm bg-white/10 text-white font-semibold border-l-4 border-[#B99656] pl-2"
          >
            <Users size={17} className="text-[#B99656]" />
            <span>Staff Directory</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-white/10 bg-[#102237] space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#B99656] text-[#142B45] font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {profile.full_name}
              </p>
              <p className="text-[10px] text-[#B99656] uppercase tracking-wider truncate">
                Administrator
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 py-2 rounded bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Bar */}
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
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 -ml-2 text-[#142B45] hover:bg-[#142B45]/5 rounded transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu size={22} />
              </button>

              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  <span className="text-[#B99656]">M/S Ridhimanvika</span>
                  <ChevronRight size={12} />
                  <span>Staff Directory</span>
                </div>
                <h1
                  className="text-base sm:text-lg font-bold text-[#142B45] truncate"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Staff Directory
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#142B45]/5 border border-[#E5E7EB] text-xs font-semibold text-[#142B45]">
                <ShieldCheck size={14} className="text-[#B99656]" />
                {profile.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E5E7EB] text-xs font-semibold text-[#142B45] hover:border-[#B99656] hover:bg-[#F5F6F7] transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#142B45]/60 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-[#142B45] text-white flex flex-col h-full shadow-2xl">
              <div className="h-[3px] bg-[#B99656]" />
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B99656] block">
                    Admin Staff Portal
                  </span>
                  <span
                    className="text-sm font-bold uppercase tracking-[0.1em] text-white"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    M/S Ridhimanvika Enterprises
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-gray-300 hover:text-white rounded"
                  aria-label="Close navigation"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 px-3 py-5">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded text-sm bg-white/10 text-white font-semibold border-l-4 border-[#B99656] pl-2"
                >
                  <Users size={17} className="text-[#B99656]" />
                  <span>Staff Directory</span>
                </Link>
              </nav>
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
