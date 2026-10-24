"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { SITE_CONFIG } from "@/lib/site-config";

export function PublicHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      if (pathname === "/") {
        if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 100
        ) {
          setActiveSection("contact");
          return;
        }

        const sections = [
          "contact",
          "approach",
          "projects",
          "services",
          "about",
          "home",
        ];
        for (const id of sections) {
          const el = document.getElementById(id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.45 && rect.bottom >= 100) {
              setActiveSection(id);
              break;
            }
          }
        }
      }
    };

    const handleHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        setActiveSection(hash);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("hashchange", handleHash);
    handleScroll();
    handleHash();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", handleHash);
    };
  }, [pathname]);

  const scrollTo = (id: string) => {
    setActiveSection(id);
    if (pathname === "/") {
      if (id === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  const isProjectsActive =
    pathname.startsWith("/projects") ||
    (pathname === "/" && activeSection === "projects");

  const isServicesActive =
    pathname.startsWith("/services") ||
    (pathname === "/" && activeSection === "services");

  const isAboutActive = pathname === "/" && activeSection === "about";
  const isApproachActive = pathname === "/" && activeSection === "approach";
  const isContactActive = pathname === "/" && activeSection === "contact";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 text-slate-100 ${
          scrolled
            ? "bg-[#131726]/95 backdrop-blur-md shadow-2xl py-2.5 sm:py-3.5 border-b border-slate-800/90"
            : "bg-[#131726]/90 backdrop-blur-md py-3.5 sm:py-5 border-b border-slate-800/60"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            onClick={() => scrollTo("home")}
            className="brand group flex items-center gap-2.5 sm:gap-3 text-white transition-opacity hover:opacity-95 shrink-0"
            aria-label="Aeromax Engineering Home"
          >
            <div className="relative flex items-center justify-center h-7 w-7 sm:h-8 sm:w-8 shrink-0 rounded bg-[#d99a36]/10 border border-[#d99a36]/40 p-1 group-hover:border-[#d99a36] group-hover:bg-[#d99a36]/20 transition-all shadow-sm">
              <Image
                src="/logo_2.webp"
                alt="Aeromax Engineering Logo"
                width={24}
                height={24}
                className="h-full w-full object-contain brightness-0 invert group-hover:scale-105 transition-transform"
                priority
              />
            </div>
            <span className="font-sans tracking-widest text-[11px] sm:text-xs font-bold uppercase text-gray-50 whitespace-nowrap">
              AEROMAX
              <span className="text-slate-400 font-normal hidden min-[360px]:inline">
                {" "}
                ENGINEERING
              </span>
            </span>
          </Link>

          {/* Desktop Nav (lg and up) */}
          <nav className="hidden lg:flex items-center gap-8 text-[11px] font-mono font-semibold tracking-widest uppercase text-slate-300">
            <Link
              href="/#about"
              onClick={() => scrollTo("about")}
              className={`hover:text-[#d99a36] transition-colors py-1 relative group ${
                isAboutActive ? "text-[#d99a36]" : ""
              }`}
            >
              <span>About</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-[#d99a36] transition-all duration-200 ${
                  isAboutActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/#services"
              onClick={() => scrollTo("services")}
              className={`hover:text-[#d99a36] transition-colors py-1 relative group ${
                isServicesActive ? "text-[#d99a36]" : ""
              }`}
            >
              <span>Services</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-[#d99a36] transition-all duration-200 ${
                  isServicesActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/projects"
              onClick={() => setActiveSection("projects")}
              className={`hover:text-[#d99a36] transition-colors py-1 relative group ${
                isProjectsActive ? "text-[#d99a36]" : ""
              }`}
            >
              <span>Projects</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-[#d99a36] transition-all duration-200 ${
                  isProjectsActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/#approach"
              onClick={() => scrollTo("approach")}
              className={`hover:text-[#d99a36] transition-colors py-1 relative group ${
                isApproachActive ? "text-[#d99a36]" : ""
              }`}
            >
              <span>Our Approach</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-[#d99a36] transition-all duration-200 ${
                  isApproachActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/#contact"
              onClick={() => scrollTo("contact")}
              className={`border px-4 py-2 transition-all flex items-center gap-2 group rounded shadow-sm ${
                isContactActive
                  ? "border-[#d99a36] bg-[#252f4e] text-[#d99a36]"
                  : "border-slate-700/90 bg-[#1d2339]/60 hover:bg-[#252f4e] text-white hover:border-[#d99a36] hover:text-[#d99a36]"
              }`}
            >
              <span>Start Conversation</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#d99a36] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </nav>

          {/* Mobile / Tablet Quick Actions (< 1024px) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <a
              href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1d2339]/80 border border-slate-700/80 text-[#d99a36] hover:bg-[#252f4e] hover:border-[#d99a36]/60 transition-all text-[11px] font-mono tracking-wider active:scale-95"
              aria-label="Call Engineering Desk"
              title="Call Aeromax Engineering"
            >
              <Phone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline uppercase font-semibold">
                Call Desk
              </span>
            </a>
            <Link
              href="/#contact"
              onClick={() => scrollTo("contact")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md font-bold text-[11px] uppercase tracking-wider transition-all active:scale-95 shadow-sm ${
                isContactActive
                  ? "bg-[#d99a36] text-[#131726] ring-2 ring-[#d99a36]/60 shadow-md"
                  : "bg-[#d99a36] hover:bg-[#c48729] text-[#131726]"
              }`}
            >
              <span>Inquire</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation (< 1024px) */}
      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />
    </>
  );
}
