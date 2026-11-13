"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Layers, Package, Compass, Send } from "lucide-react";

export interface MobileBottomNavProps {
  activeSection?: string;
  onSelectSection?: (section: string) => void;
}

export function MobileBottomNav({
  activeSection: externalActiveSection,
  onSelectSection,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const [internalActiveSection, setInternalActiveSection] =
    useState<string>("home");

  const activeSection =
    externalActiveSection !== undefined
      ? externalActiveSection
      : internalActiveSection;
  const setActiveSection = onSelectSection || setInternalActiveSection;

  // Track active section on the homepage as user scrolls if no external controller
  useEffect(() => {
    if (externalActiveSection !== undefined) return;
    if (pathname !== "/") return;

    const handleScroll = () => {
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
  }, [pathname, externalActiveSection, setActiveSection]);

  const scrollToElement = (id: string) => {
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

  const isHomeActive =
    pathname === "/" &&
    (activeSection === "home" || activeSection === "about" || !activeSection) &&
    !isProductsActive &&
    !isServicesActive;

  const isApproachActive = pathname === "/" && activeSection === "approach";
  const isContactActive = pathname === "/" && activeSection === "contact";

  const navItems = [
    {
      id: "home",
      label: "Home",
      href: "/",
      icon: Home,
      isActive: isHomeActive,
      onClick: () => {
        setActiveSection("home");
        scrollToElement("home");
      },
    },
    {
      id: "services",
      label: "Services",
      href: "/#services",
      icon: Layers,
      isActive: isServicesActive,
      onClick: () => {
        setActiveSection("services");
        scrollToElement("services");
      },
    },
    {
      id: "products",
      label: "Products",
      href: "/products",
      icon: Package,
      isActive: isProductsActive,
      onClick: () => {
        setActiveSection("products");
      },
    },
    {
      id: "approach",
      label: "Approach",
      href: "/#approach",
      icon: Compass,
      isActive: isApproachActive,
      onClick: () => {
        setActiveSection("approach");
        scrollToElement("approach");
      },
    },
    {
      id: "contact",
      label: "Contact",
      href: "/#contact",
      icon: Send,
      isActive: isContactActive,
      onClick: () => {
        setActiveSection("contact");
        scrollToElement("contact");
      },
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation Tabs"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-warm-cream/95 backdrop-blur-xl border-t border-deep-purple/10 shadow-2xl text-deep-purple pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] pt-1 px-2 select-none"
    >
      <div className="max-w-md sm:max-w-lg md:max-w-xl mx-auto grid grid-cols-5 items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center py-1.5 sm:py-2 px-1 sm:px-2 rounded-lg transition-colors duration-150 motion-safe:active:scale-95 relative group ${
                item.isActive
                  ? "!text-deep-purple text-deep-purple font-bold"
                  : "!text-deep-purple/70 text-deep-purple/70 hover:!text-deep-purple hover:text-deep-purple"
              }`}
            >
              {item.isActive && (
                <span className="absolute top-0 w-8 sm:w-10 h-[2px] bg-vibrant-purple rounded-full shadow-[0_0_8px_var(--color-vibrant-purple)]" />
              )}
              <div
                className={`p-1.5 rounded-xl transition-colors duration-200 ${
                  item.isActive
                    ? "bg-soft-lavender text-deep-purple"
                    : "text-deep-purple/70 group-hover:text-deep-purple group-hover:bg-soft-lavender/30"
                }`}
              >
                <Icon
                  className={`h-5 w-5 transition-colors duration-200 ${
                    item.isActive
                      ? "!text-vibrant-purple text-vibrant-purple stroke-vibrant-purple"
                      : "!text-deep-purple/70 text-deep-purple/70 group-hover:!text-deep-purple group-hover:text-deep-purple stroke-current"
                  }`}
                />
              </div>
              <span
                className={`text-[10px] sm:text-[11px] font-sans transition-colors duration-200 ${
                  item.isActive
                    ? "font-bold !text-deep-purple text-deep-purple"
                    : "font-medium !text-deep-purple/70 text-deep-purple/70 group-hover:!text-deep-purple group-hover:text-deep-purple"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
