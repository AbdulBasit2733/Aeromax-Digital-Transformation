"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[var(--hero-bg)]/95 backdrop-blur-md shadow-2xl py-3.5 border-b border-[var(--slate-800)]/90"
          : "bg-[var(--hero-bg)]/70 backdrop-blur-sm py-5 border-b border-[var(--slate-800)]/40"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="brand group flex items-center gap-3 text-white transition-opacity hover:opacity-95"
          onClick={closeMenu}
          aria-label="Aeromax Engineering Home"
        >
          <div className="relative flex items-center justify-center h-8 w-8 rounded bg-[#d99a36]/10 border border-[#d99a36]/40 p-1 group-hover:border-[#d99a36] group-hover:bg-[#d99a36]/20 transition-all shadow-sm">
            <Image
              src="/logo_2.webp"
              alt="Aeromax Engineering Logo"
              width={24}
              height={24}
              className="h-full w-full object-contain brightness-0 invert group-hover:scale-105 transition-transform"
              priority
            />
          </div>
          <span className="font-sans tracking-widest text-xs font-bold uppercase text-gray-50">
            AEROMAX<span className="text-[var(--slate-400)] font-normal"> ENGINEERING</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-[11px] font-mono font-semibold tracking-widest uppercase text-[var(--slate-300)]">
          <Link
            href="/#about"
            className="hover:text-[#d99a36] transition-colors py-1 relative group"
          >
            <span>About</span>
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#d99a36] transition-all duration-200 group-hover:w-full" />
          </Link>
          <Link
            href="/#services"
            className="hover:text-[#d99a36] transition-colors py-1 relative group"
          >
            <span>Services</span>
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#d99a36] transition-all duration-200 group-hover:w-full" />
          </Link>
          <Link
            href="/projects"
            className={`hover:text-[#d99a36] transition-colors py-1 relative group ${
              pathname.startsWith("/projects") ? "text-[#d99a36]" : ""
            }`}
          >
            <span>Projects</span>
            <span
              className={`absolute bottom-0 left-0 h-[2px] bg-[#d99a36] transition-all duration-200 ${
                pathname.startsWith("/projects") ? "w-full" : "w-0 group-hover:w-full"
              }`}
            />
          </Link>
          <Link
            href="/#approach"
            className="hover:text-[#d99a36] transition-colors py-1 relative group"
          >
            <span>Our Approach</span>
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#d99a36] transition-all duration-200 group-hover:w-full" />
          </Link>
          <Link
            href="/#contact"
            className="border border-[var(--slate-700)]/90 bg-[var(--section-dark)]/60 hover:bg-[var(--slate-700)] px-4 py-2 text-white hover:border-[#d99a36] hover:text-[#d99a36] transition-all flex items-center gap-2 group rounded shadow-sm"
          >
            <span>Start Conversation</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
          <ThemeToggle size="sm" variant="minimal" />
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="md:hidden text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#d99a36]"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[var(--hero-bg)]/98 backdrop-blur-xl border-b border-[var(--slate-800)] px-6 py-6 space-y-4 shadow-2xl animate-in slide-in-from-top duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--slate-800)] text-[10px] font-mono uppercase text-slate-500 tracking-widest">
            <span>NAV // AMX-MENU</span>
            <span className="text-[#d99a36]">READY</span>
          </div>
          <nav className="flex flex-col space-y-3 text-xs font-mono font-semibold tracking-widest uppercase text-[var(--slate-300)]">
            <Link
              href="/#about"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36] border-b border-[var(--slate-800)]/40"
            >
              01 // About
            </Link>
            <Link
              href="/#services"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36] border-b border-[var(--slate-800)]/40"
            >
              02 // Services
            </Link>
            <Link
              href="/projects"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36] border-b border-[var(--slate-800)]/40"
            >
              03 // Projects
            </Link>
            <Link
              href="/#approach"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36] border-b border-[var(--slate-800)]/40"
            >
              04 // Our Approach
            </Link>
            <div className="pt-2">
              <Link
                href="/#contact"
                onClick={closeMenu}
                className="w-full text-center block bg-[#d99a36] hover:bg-[#c48729] text-[#131726] py-3 rounded font-bold uppercase tracking-wider transition-colors shadow-lg shadow-[#d99a36]/20"
              >
                Start Conversation ↗
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
