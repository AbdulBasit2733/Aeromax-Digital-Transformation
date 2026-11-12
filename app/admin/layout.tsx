"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useFeedback } from "@/context/feedback-context";
import {
  LayoutDashboard,
  Inbox,
  Package,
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

  // Close the mobile drawer whenever the route changes (adjusting state during render).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileNavOpen(false);
  }

  // Close on Escape.

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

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
      label: "Product Manager",
      href: "/admin/products",
      icon: Package,
      active: pathname.startsWith("/admin/products"),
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
    <div className="h-screen overflow-hidden bg-warm-cream text-deep-purple flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 h-screen sticky top-0 z-30 select-none bg-deep-purple text-warm-cream border-r border-deep-purple/20 flex-shrink-0">
        <div className="h-20 px-6 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <Link href="/admin" className="brand text-warm-cream flex items-center gap-3">
            <div className="relative flex items-center justify-center h-8 w-8 rounded bg-soft-lavender/20 border border-soft-lavender/40 p-1 shadow-sm">
              <Image
                src="/logo_2.webp"
                alt="Aeromax Admin Logo"
                width={24}
                height={24}
                className="h-full w-full object-contain brightness-0 invert"
              />
            </div>
            <span className="font-sans text-xs tracking-widest font-bold uppercase">
              AEROMAX <span className="text-soft-lavender">ADMIN</span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-warm-cream/50 mb-2">
            Operations
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-semibold uppercase tracking-wider transition-all ${
                  item.active
                    ? "bg-soft-lavender text-deep-purple font-bold"
                    : "text-warm-cream/70 hover:text-warm-cream hover:bg-white/10"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-white/10 bg-deep-purple flex-shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-soft-lavender/20 border border-soft-lavender/40 flex items-center justify-center text-soft-lavender">
              <UserCheck className="h-4 w-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-warm-cream truncate">Administrator</p>
              <p className="text-[10px] text-warm-cream/60 truncate">
                admin@aeromaxengineering.com
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 text-center py-2 px-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded text-[10px] font-semibold tracking-wider text-warm-cream flex items-center justify-center gap-1 transition-colors"
            >
              Live Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              onClick={handleSignOut}
              className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-200 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 h-screen overflow-y-auto flex flex-col min-w-0 bg-warm-cream">
        {/* Mobile Header */}
        <header className="md:hidden bg-deep-purple text-warm-cream border-b border-white/10 px-4 py-3.5 flex items-center justify-between sticky top-0 z-40 flex-shrink-0">
          <Link href="/admin" className="brand text-warm-cream flex items-center gap-2.5">
            <div className="relative flex items-center justify-center h-7 w-7 rounded bg-soft-lavender/20 border border-soft-lavender/40 p-1 shadow-sm">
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
            className="p-2.5 -mr-2 rounded-lg text-warm-cream/80 hover:text-warm-cream hover:bg-white/10 cursor-pointer"
            aria-label="Toggle mobile navigation"
            aria-expanded={mobileNavOpen}
            aria-controls="admin-mobile-drawer"
          >
            {mobileNavOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div id="admin-mobile-drawer" className="md:hidden sticky top-[60px] z-30 bg-deep-purple text-warm-cream border-b border-white/10 p-4 space-y-1.5 max-h-[calc(100vh-60px)] overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs uppercase font-semibold ${
                  item.active ? "bg-soft-lavender text-deep-purple" : "text-warm-cream/80"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
              <Link href="/" target="_blank" className="text-xs text-soft-lavender flex items-center gap-1 min-h-11">
                View Site <ExternalLink className="h-3 w-3" />
              </Link>
              <Button variant="destructive" size="sm" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          </div>
        )}

        {/* Children pages */}
        <main className="flex-1 w-full min-w-0 max-w-7xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
