"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const emptySubscribe = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2025;

export function PublicFooter() {
  const year = useSyncExternalStore(
    emptySubscribe,
    getClientYear,
    getServerYear,
  );
  const pathname = usePathname() || "/";

  return (
    <footer className="bg-warm-cream text-deep-purple border-t border-deep-purple/10 relative overflow-hidden">
      {/* Subtle CAD Grid Background */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(33, 13, 53, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(33, 13, 53, 0.25) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-28 sm:pb-32 lg:pb-16 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 py-8 sm:py-12">
          {/* Brand & Overview */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-2">
            <Link href="/" className="brand group flex items-center gap-3">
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
            <p className="text-deep-purple/75 text-sm max-w-sm sm:max-w-md lg:max-w-sm leading-relaxed">
              Industrial MEP engineering, commercial VRF climate systems, and
              precision structural coordination built for durability across
              Maharashtra&apos;s manufacturing corridors.
            </p>
            <div className="pt-2 text-[11px] text-deep-purple/60 font-mono tracking-wider space-y-1">
              <div className="font-bold">REGIONAL OPERATIONS:</div>
              <div className="text-deep-purple/80 leading-relaxed">
                Shendra DMIC • Chikaltha MIDC • Waluj • Auric City
              </div>
            </div>
          </div>

          {/* Capabilities */}
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-widest font-extrabold text-vibrant-purple">
              Capabilities
            </p>
            <ul className="space-y-2 text-xs uppercase tracking-wider text-deep-purple/80 font-sans font-semibold">
              <li>
                <Link
                  href="/services/hvac"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname === "/services/hvac"
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>VRF Climate Systems</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/services/mechanical"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname === "/services/mechanical"
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Mechanical Systems</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/services/electrical"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname === "/services/electrical"
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Electrical Infrastructure</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/services/plumbing"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname === "/services/plumbing"
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Plumbing &amp; Sanitation</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/services/green-environment-solutions"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname === "/services/green-environment-solutions"
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Green Energy Retrofits</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Portfolio & Navigation Links */}
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-widest font-extrabold text-vibrant-purple">
              Navigation
            </p>
            <ul className="space-y-2 text-xs uppercase tracking-wider text-deep-purple/80 font-sans font-semibold">
              <li>
                <Link
                  href="/#about"
                  className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1"
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Who We Are</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname.startsWith("/services")
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Capabilities</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className={`group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1 ${
                    pathname.startsWith("/products")
                      ? "text-vibrant-purple font-bold"
                      : ""
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Products</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/#approach"
                  className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1"
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Our Approach</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="group inline-flex items-center gap-1.5 transition-all duration-200 hover:text-vibrant-purple hover:translate-x-1"
                >
                  <span className="h-1 w-1 rounded-full bg-vibrant-purple/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span>Consultation Desk</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Desk */}
          <div className="space-y-3 sm:col-span-2 md:col-span-2 lg:col-span-1">
            <p className="text-[11px] font-mono uppercase tracking-widest font-extrabold text-vibrant-purple">
              Engineering Desk
            </p>
            <p className="text-xs text-deep-purple/75 leading-relaxed max-w-sm">
              Consult with our senior MEP engineering team regarding technical
              site specifications.
            </p>
            <div className="pt-1 space-y-2">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-1.5 text-xs text-deep-purple hover:text-vibrant-purple uppercase tracking-wider font-mono font-bold break-all sm:break-normal transition-colors"
              >
                <span>{SITE_CONFIG.email}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
              <a
                href={`tel:${SITE_CONFIG.phone}`}
                className="inline-flex items-center gap-1.5 text-xs text-deep-purple hover:text-vibrant-purple font-mono font-bold block transition-colors"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{SITE_CONFIG.phone}</span>
              </a>
            </div>
            <div className="text-[11px] font-mono text-deep-purple/60 pt-2">
              We reply within 24 hours
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-deep-purple/10 flex flex-col md:flex-row items-center justify-between text-xs text-deep-purple/65 gap-4 text-center md:text-left">
          <p className="order-2 md:order-1 font-medium">
            &copy; {year} Aeromax Engineering Solutions. All rights reserved.
          </p>
          <div className="order-1 md:order-2 flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2 font-mono text-[10px] sm:text-[11px]">
            <span className="text-deep-purple/70">
              Government &amp; NBC Compliant
            </span>
            <span className="text-deep-purple/30 hidden sm:inline">•</span>
            <span className="text-deep-purple/70">
              Quality Tested &amp; Inspected
            </span>
            <span className="text-deep-purple/30 hidden sm:inline">•</span>
            <span className="text-vibrant-purple font-bold">
              Built to endure.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
