"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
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
          "regions",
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
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 text-deep-purple ${
          scrolled
            ? "bg-warm-cream/95 backdrop-blur-md shadow-md py-2.5 sm:py-3.5 border-b border-deep-purple/10"
            : "bg-warm-cream/90 backdrop-blur-md py-3 sm:py-4 border-b border-deep-purple/10"
        }`}
      >
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-2.5 sm:gap-3">
          {/* Brand */}
          <BrandLogo onClick={() => scrollTo("home")} />

          {/* Desktop Nav (lg and up) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-8 text-sm font-sans font-semibold text-deep-purple/90 whitespace-nowrap">
            <Link
              href="/#about"
              onClick={() => scrollTo("about")}
              className={`hover:text-vibrant-purple transition-colors py-1 relative group ${
                isAboutActive ? "text-vibrant-purple font-bold" : "text-deep-purple/90"
              }`}
            >
              <span>Who We Are</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] w-full bg-vibrant-purple origin-left motion-safe:transition-transform duration-200 ${
                  isAboutActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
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
              <span>Capabilities</span>
              <span
                className={`absolute bottom-0 left-0 h-[2px] w-full bg-vibrant-purple origin-left motion-safe:transition-transform duration-200 ${
                  isServicesActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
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
                className={`absolute bottom-0 left-0 h-[2px] w-full bg-vibrant-purple origin-left motion-safe:transition-transform duration-200 ${
                  isProductsActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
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
                className={`absolute bottom-0 left-0 h-[2px] w-full bg-vibrant-purple origin-left motion-safe:transition-transform duration-200 ${
                  isApproachActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>

            <Link
              href="/#contact"
              onClick={() => scrollTo("contact")}
              className={`border border-deep-purple/25 bg-warm-cream/60 hover:bg-soft-lavender/30 px-4 py-2 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple transition-colors flex items-center gap-2 group rounded-full shadow-sm text-xs font-sans font-bold ml-1 xl:ml-2 ${
                isContactActive
                  ? "border-vibrant-purple text-vibrant-purple bg-soft-lavender/40"
                  : ""
              }`}
            >
              <span>Consultation Desk</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:transition-transform shrink-0" />
            </Link>
          </nav>

          {/* Mobile / Tablet Quick Actions (< 1024px) */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <a
              href={`tel:${SITE_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-deep-purple/25 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple transition-colors text-xs font-sans font-semibold"
              aria-label="Call Engineering Desk"
              title="Call Aeromax Engineering"
            >
              <Phone className="h-3.5 w-3.5 text-vibrant-purple shrink-0" />
              <span className="hidden sm:inline">Call Desk</span>
            </a>
            <Link
              href="/#contact"
              onClick={() => scrollTo("contact")}
              className={`inline-flex items-center justify-center min-h-[38px] gap-1 px-3 sm:px-3.5 py-1.5 rounded-full border border-deep-purple/25 text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple bg-warm-cream/60 hover:bg-soft-lavender/30 font-sans font-bold text-xs shadow-sm transition-colors ${
                isContactActive
                  ? "border-vibrant-purple text-vibrant-purple bg-soft-lavender/40"
                  : ""
              }`}
            >
              <span>Inquire</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-vibrant-purple shrink-0" />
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
