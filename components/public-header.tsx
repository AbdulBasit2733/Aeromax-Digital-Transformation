"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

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
          ? "bg-[#1d2339]/95 backdrop-blur-md shadow-lg py-3.5 border-b border-slate-800"
          : "bg-[#1d2339]/90 backdrop-blur-sm py-5 border-b border-slate-800/50"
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
          <span className="brand-mark">A</span>
          <span className="font-sans tracking-widest text-xs font-bold uppercase">
            AEROMAX<span className="brand-light"> ENGINEERING</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-[11px] font-semibold tracking-widest uppercase text-slate-300">
          <Link
            href="/#about"
            className="hover:text-[#d99a36] transition-colors py-1"
          >
            About
          </Link>
          <Link
            href="/#services"
            className="hover:text-[#d99a36] transition-colors py-1"
          >
            Services
          </Link>
          <Link
            href="/projects"
            className={`hover:text-[#d99a36] transition-colors py-1 ${
              pathname.startsWith("/projects") ? "text-[#d99a36]" : ""
            }`}
          >
            Projects
          </Link>
          <Link
            href="/#approach"
            className="hover:text-[#d99a36] transition-colors py-1"
          >
            Our Approach
          </Link>
          <Link
            href="/#contact"
            className="border border-slate-600 px-4 py-2 text-white hover:border-[#d99a36] hover:text-[#d99a36] transition-all flex items-center gap-2 group"
          >
            Start Conversation
            <ArrowUpRight className="h-3.5 w-3.5 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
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
        <div className="md:hidden bg-[#131726] border-b border-slate-800 px-6 py-6 space-y-4 shadow-2xl animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3 text-xs font-semibold tracking-widest uppercase text-slate-300">
            <Link
              href="/#about"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36]"
            >
              About
            </Link>
            <Link
              href="/#services"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36]"
            >
              Services
            </Link>
            <Link
              href="/projects"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36]"
            >
              Projects
            </Link>
            <Link
              href="/#approach"
              onClick={closeMenu}
              className="py-2 hover:text-[#d99a36]"
            >
              Our Approach
            </Link>
            <div className="pt-2">
              <Link
                href="/#contact"
                onClick={closeMenu}
                className="w-full text-center block bg-[#d99a36] text-[#1d2339] py-3 rounded font-bold uppercase tracking-wider"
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
