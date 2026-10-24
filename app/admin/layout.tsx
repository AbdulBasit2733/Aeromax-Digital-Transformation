"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useFeedback } from "@/context/feedback-context";
import {
  LayoutDashboard,
  Inbox,
  FolderKanban,
  Layers,
  MonitorPlay,
  ShieldAlert,
  LogOut,
  ExternalLink,
  Menu,
  X,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { showConfirm, showSuccess } = useFeedback();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // If on login page, render clean container without sidebar/topbar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleSignOut = () => {
    showConfirm({
      title: "Confirm Sign Out",
      message: "Are you sure you want to end your administrator session?",
      confirmLabel: "Sign Out",
      cancelLabel: "Stay Logged In",
      onConfirm: async () => {
        await signOut({ callbackUrl: "/admin/login" });
        showSuccess({
          title: "Session Terminated",
          message: "You have been successfully signed out.",
        });
      },
    });
  };

  const navItems = [
    {
      label: "Overview",
      href: "/admin",
      icon: LayoutDashboard,
      active: pathname === "/admin",
    },
    {
      label: "Inquiries & Leads",
      href: "/admin/inquiries",
      icon: Inbox,
      active: pathname.startsWith("/admin/inquiries"),
    },
    {
      label: "Project Manager",
      href: "/admin/projects",
      icon: FolderKanban,
      active: pathname.startsWith("/admin/projects"),
    },
    {
      label: "Services",
      href: "/admin/services",
      icon: Layers,
      active: pathname.startsWith("/admin/services"),
    },
    {
      label: "Hero Manager",
      href: "/admin/hero",
      icon: MonitorPlay,
      active: pathname.startsWith("/admin/hero"),
    },
    {
      label: "Security & Audit",
      href: "/admin/security",
      icon: ShieldAlert,
      active: pathname.startsWith("/admin/security"),
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--admin-bg)] text-[var(--slate-100)] flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[var(--admin-sidebar)] border-r border-[var(--slate-800)] flex-shrink-0">
        <div className="p-6 border-b border-[var(--slate-800)] flex items-center justify-between">
          <Link href="/admin" className="brand text-white flex items-center gap-3">
            <div className="relative flex items-center justify-center h-8 w-8 rounded bg-[#d99a36]/10 border border-[#d99a36]/40 p-1 shadow-sm">
              <Image
                src="/logo_2.webp"
                alt="Aeromax Admin Logo"
                width={24}
                height={24}
                className="h-full w-full object-contain brightness-0 invert"
              />
            </div>
            <span className="font-sans text-xs tracking-widest font-bold uppercase">
              AEROMAX <span className="text-[#d99a36]">ADMIN</span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 py-6 px-4 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--slate-500)] mb-2">
            Operations
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  item.active
                    ? "bg-[#d99a36] text-[#1d2339] font-bold shadow-md"
                    : "text-[var(--slate-400)] hover:text-white hover:bg-[var(--slate-800)]/60"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-[var(--slate-800)] bg-[var(--admin-sidebar)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-[#d99a36]/20 border border-[#d99a36]/40 flex items-center justify-center text-[#d99a36]">
              <UserCheck className="h-4 w-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">Administrator</p>
              <p className="text-[10px] text-[var(--slate-400)] truncate">
                admin@aeromaxengineering.com
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 text-center py-2 px-2 bg-[var(--slate-800)] hover:bg-[var(--slate-700)] rounded text-[10px] font-semibold tracking-wider text-[var(--slate-300)] flex items-center justify-center gap-1 transition-colors"
            >
              Live Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              onClick={handleSignOut}
              className="p-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden bg-[var(--admin-sidebar)] border-b border-[var(--slate-800)] p-4 flex items-center justify-between sticky top-0 z-30">
          <Link href="/admin" className="brand text-white flex items-center gap-2.5">
            <div className="relative flex items-center justify-center h-7 w-7 rounded bg-[#d99a36]/10 border border-[#d99a36]/40 p-1 shadow-sm">
              <Image
                src="/logo_2.webp"
                alt="Aeromax Admin Logo"
                width={20}
                height={20}
                className="h-full w-full object-contain brightness-0 invert"
              />
            </div>
            <span className="text-xs tracking-wider font-bold">AEROMAX ADMIN</span>
          </Link>
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="p-2 text-[var(--slate-300)] hover:text-white"
          >
            {mobileNavOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden bg-[var(--admin-sidebar)] border-b border-[var(--slate-800)] p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded text-xs uppercase font-semibold ${
                  item.active ? "bg-[#d99a36] text-[#1d2339]" : "text-[var(--slate-300)]"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-[var(--slate-800)] flex justify-between items-center">
              <Link href="/" className="text-xs text-[#d99a36] flex items-center gap-1">
                View Site <ExternalLink className="h-3 w-3" />
              </Link>
              <Button variant="destructive" size="sm" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          </div>
        )}

        {/* Children pages */}
        <div className="flex-1 p-4 sm:p-8 bg-[var(--admin-bg)] overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
