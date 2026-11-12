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
          "products",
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

  const isProductsActive =
    pathname.startsWith("/products") ||
    (pathname === "/" && activeSection === "products");

  const isServicesActive =
    pathname.startsWith("/services") ||
    (pathname === "/" && activeSection === "services");

  const isAboutActive = pathname === "/" && activeSection === "about";
  const isApproachActive = pathname === "/" && activeSection === "approach";
  const isContactActive = pathname === "/" && activeSection === "contact";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 text-deep-purple ${
          scrolled
            ? "bg-warm-cream/95 backdrop-blur-md shadow-md py-2.5 sm:py-3.5 border-b border-deep-purple/10"
            : "bg-warm-cream/90 backdrop-blur-md py-3.5 sm:py-5 border-b border-deep-purple/10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            onClick={() => scrollTo("home")}
            className="brand group flex items-center gap-2.5 sm:gap-3 text-deep-purple transition-opacity hover:opacity-95 shrink-0"
            aria-label="Aeromax Engineering Home"
          >
            <div className="relative flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-lg bg-deep-purple text-warm-cream p-1.5 border border-deep-purple/20 group-hover:border-vibrant-purple group-hover:bg-vibrant-purple transition-all shadow-sm">
              <Image
                src="/logo_2.webp"
                alt="Aeromax Engineering Logo"
                width={24}
                height={24}
                className="h-full w-full object-contain brightness-0 invert group-hover:scale-105 transition-transform"
                priority
              />
            </div>
            <span className="font-sans tracking-widest text-xs sm:text-sm font-bold uppercase text-deep-purple whitespace-nowrap">
              AEROMAX
              <span className="text-deep-purple/60 font-normal tracking-widest text-[10px] sm:text-xs ml-1.5 hidden min-[380px]:inline">
                ENGINEERING
              </span>
            </span>
          </Link>

          {/* Desktop Nav (lg and up) */}
          <nav className="hidden lg:flex items-center gap-8 text-[11px] sm:text-xs font-mono font-semibold tracking-widest uppercase text-deep-purple/90">
            <Link
              href="/#about"
              onClick={() => scrollTo("about")}
              className={`hover:text-vibrant-purple transition-colors py-1 relative group ${
                isAboutActive ? "text-vibrant-purple font-bold" : "text-deep-purple/90"
              }`}
            >
              <span>About</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-vibrant-purple transition-all duration-200 ${
                  isAboutActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/#services"
              onClick={() => scrollTo("services")}
              className={`hover:text-vibrant-purple transition-colors py-1 relative group ${
                isServicesActive ? "text-vibrant-purple font-bold" : "text-deep-purple/90"
              }`}
            >
              <span>Services</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-vibrant-purple transition-all duration-200 ${
                  isServicesActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/products"
              onClick={() => setActiveSection("products")}
              className={`hover:text-vibrant-purple transition-colors py-1 relative group ${
                isProductsActive ? "text-vibrant-purple font-bold" : "text-deep-purple/90"
              }`}
            >
              <span>Products</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-vibrant-purple transition-all duration-200 ${
                  isProductsActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
            <Link
              href="/#approach"
              onClick={() => scrollTo("approach")}
              className={`hover:text-vibrant-purple transition-colors py-1 relative group ${
                isApproachActive ? "text-vibrant-purple font-bold" : "text-deep-purple/90"
              }`}
            >
              <span>Our Approach</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] bg-vibrant-purple transition-all duration-200 ${
                  isApproachActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>

            <Link
              href="/#contact"
              onClick={() => scrollTo("contact")}
              className={`border border-deep-purple/25 bg-warm-cream/60 hover:bg-soft-lavender/30 px-4 py-2 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple transition-all flex items-center gap-2 group rounded-lg shadow-sm text-xs font-mono font-semibold tracking-wider uppercase ml-2 ${
                isContactActive
                  ? "border-vibrant-purple text-vibrant-purple bg-soft-lavender/40"
                  : ""
              }`}
            >
              <span>Start Conversation</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </nav>

          {/* Mobile / Tablet Quick Actions (< 1024px) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <a
              href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-deep-purple/25 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple transition text-[11px] font-mono font-semibold uppercase tracking-wider active:scale-95"
              aria-label="Call Engineering Desk"
              title="Call Aeromax Engineering"
            >
              <Phone className="h-3.5 w-3.5 text-vibrant-purple" />
              <span className="hidden sm:inline">Call Desk</span>
            </a>
            <Link
              href="/#contact"
              onClick={() => scrollTo("contact")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-deep-purple/25 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple bg-warm-cream/60 hover:bg-soft-lavender/30 font-mono font-semibold text-[11px] uppercase tracking-wider active:scale-95 shadow-sm transition-all ${
                isContactActive
                  ? "border-vibrant-purple text-vibrant-purple bg-soft-lavender/40"
                  : ""
              }`}
            >
              <span>Inquire</span>
              <ArrowUpRight className="h-3 w-3 text-vibrant-purple" />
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
