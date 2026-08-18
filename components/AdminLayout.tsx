"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Utensils,
  ChefHat,
  Users,
  CalendarCheck,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  Home,
  User as UserIcon,
} from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const { user, staffProfile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // If the authenticated user is NOT an admin (e.g. reception or kitchen),
  // do NOT render the admin sidebar layout. Return page content directly.
  if (staffProfile && staffProfile.role !== "admin") {
    return <>{children}</>;
  }

  // Nav Links
  const navItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      name: "Reception",
      href: "/reception",
      icon: Utensils,
      exact: false,
    },
    {
      name: "Kitchen",
      href: "/kitchen",
      icon: ChefHat,
      exact: false,
    },
    {
      name: "Staff Management",
      href: "/admin/staff",
      icon: Users,
      exact: false,
    },
    {
      name: "Attendance",
      href: "/admin/attendance",
      icon: CalendarCheck,
      exact: false,
    },
  ];

  const isActive = (itemHref: string, exact: boolean) => {
    if (exact) {
      return pathname === itemHref;
    }
    return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
  };

  // Render sidebar items list
  const renderNavLinks = (closeMobile = false) => (
    <nav className="space-y-1.5 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => closeMobile && setMobileOpen(false)}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 group relative ${
              active
                ? "bg-[#B32B20] text-white shadow-lg shadow-red-950/50 border border-red-700"
                : "text-stone-400 hover:text-white hover:bg-stone-850/80 border border-transparent"
            }`}
          >
            {/* Active Pill Indicator */}
            {active && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#FE9A00] rounded-r-full shadow-md" />
            )}

            <Icon
              className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                active ? "text-[#FE9A00]" : "text-stone-400 group-hover:text-stone-200"
              }`}
            />

            {!collapsed && (
              <span className="truncate flex-1 flex items-center justify-between">
                {item.name}
                {active && <ChevronRight className="w-4 h-4 text-amber-300 shrink-0" />}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col md:flex-row">
      {/* MOBILE TOP BAR */}
      <header className="md:hidden w-full bg-[#B32B20] border-b border-red-900 px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-xl">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-950 rounded-xl flex items-center justify-center border border-red-800">
            <Utensils className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <span className="font-black text-sm text-white uppercase tracking-wider block leading-tight">
              TABLECORE
            </span>
            <span className="text-[10px] text-red-200 font-bold uppercase tracking-widest block">
              Admin Portal
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-white bg-red-950 hover:bg-red-900 rounded-xl border border-red-800 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6 text-amber-300" /> : <Menu className="w-6 h-6 text-white" />}
          </button>
        </div>
      </header>

      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden md:flex flex-col justify-between bg-stone-900 border-r border-stone-800 transition-all duration-300 sticky top-0 h-screen shrink-0 z-40 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div>
          {/* Logo & Header */}
          <div className="p-5 border-b border-stone-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 bg-[#B32B20] rounded-2xl flex items-center justify-center border border-red-800 shadow-md shrink-0">
                <Utensils className="w-5 h-5 text-amber-300" />
              </div>
              {!collapsed && (
                <div className="truncate">
                  <h1 className="font-black text-sm uppercase text-white tracking-wider truncate">
                    TABLECORE
                  </h1>
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> ADMIN SYSTEM
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Nav Links */}
          {renderNavLinks()}
        </div>

        {/* Footer User Info & Actions */}
        <div className="p-4 border-t border-stone-800 bg-stone-950/60 space-y-3">
          {!collapsed && (
            <div className="flex items-center gap-2.5 bg-stone-900 p-2.5 rounded-2xl border border-stone-800">
              <div className="w-8 h-8 bg-amber-500/20 text-amber-400 rounded-xl flex items-center justify-center border border-amber-500/30 shrink-0 font-black text-xs uppercase">
                {staffProfile?.full_name?.charAt(0) || "A"}
              </div>
              <div className="truncate">
                <p className="text-xs font-extrabold text-white truncate">
                  {staffProfile?.full_name || "Admin User"}
                </p>
                <p className="text-[10px] text-amber-400 font-mono uppercase tracking-wider font-bold">
                  {staffProfile?.role || "admin"}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="p-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white rounded-xl transition-all flex items-center justify-center flex-1 text-xs font-bold gap-2"
              title="Go to Customer Menu"
            >
              <Home className="w-4 h-4 text-amber-400" />
              {!collapsed && <span>Customer Menu</span>}
            </Link>

            <button
              onClick={signOut}
              className="p-2.5 bg-red-950 hover:bg-red-900 border border-red-800 text-red-200 hover:text-white rounded-xl transition-all cursor-pointer flex items-center justify-center text-xs font-bold"
              title="Logout"
            >
              <LogOut className="w-4 h-4 text-red-300" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE DRAWER OVERLAY */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm flex flex-col justify-between pt-16">
          <div className="bg-stone-900 border-b border-stone-800 flex-1 overflow-y-auto">
            {/* User info bar */}
            <div className="p-4 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-500/20 text-amber-300 rounded-xl flex items-center justify-center border border-amber-500/30 font-bold">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-white">{staffProfile?.full_name || "Admin User"}</p>
                  <p className="text-[10px] text-amber-400 font-mono uppercase font-bold">
                    {user?.email || "admin@tablecore.com"}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase rounded-lg border border-amber-500/30">
                ADMIN
              </span>
            </div>

            {renderNavLinks(true)}
          </div>

          <div className="p-4 bg-stone-950 border-t border-stone-800 space-y-2">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-200 rounded-xl flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider"
            >
              <Home className="w-4 h-4 text-amber-400" />
              Customer Front Menu
            </Link>

            <button
              onClick={() => {
                setMobileOpen(false);
                signOut();
              }}
              className="w-full py-3 bg-red-950 hover:bg-red-900 border border-red-800 text-white rounded-xl flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-red-300" />
              LOGOUT OF ADMIN
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT WRAPPER */}
      <main className="flex-1 w-full min-w-0 overflow-x-hidden min-h-screen">
        {children}
      </main>
    </div>
  );
}
