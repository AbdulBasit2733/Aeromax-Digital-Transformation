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
  const year = useSyncExternalStore(emptySubscribe, getClientYear, getServerYear);
  const pathname = usePathname() || "/";

  return (
    <footer className="bg-[#131726] text-white border-t border-slate-800/90 relative overflow-hidden">
      {/* Subtle CAD Grid Background */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(217, 154, 54, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(217, 154, 54, 0.3) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-28 sm:pb-32 lg:pb-16 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 py-8 sm:py-12">
          {/* Brand & Overview */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-2">
            <Link href="/" className="brand group flex items-center gap-3">
              <div className="relative flex items-center justify-center h-8 w-8 rounded bg-[#d99a36]/10 border border-[#d99a36]/40 p-1 group-hover:border-[#d99a36] group-hover:bg-[#d99a36]/20 transition-all shadow-sm">
                <Image
                  src="/logo_2.webp"
                  alt="Aeromax Engineering Logo"
                  width={24}
                  height={24}
                  className="h-full w-full object-contain brightness-0 invert group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="font-sans tracking-widest text-xs font-bold uppercase text-white">
                AEROMAX
                <span className="text-slate-400 font-normal"> ENGINEERING</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm max-w-sm sm:max-w-md lg:max-w-sm leading-relaxed">
              Industrial MEP engineering, commercial VRF climate systems, and
              precision structural coordination built for durability across
              Maharashtra&apos;s manufacturing corridors.
            </p>
            <div className="pt-2 text-[11px] text-slate-500 font-mono tracking-wider space-y-1">
              <div>REGIONAL OPERATIONS:</div>
              <div className="text-slate-400 leading-relaxed">
                Shendra DMIC • Chikaltha MIDC • Waluj • Auric City
              </div>
            </div>
          </div>

          {/* Capabilities */}
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-widest font-bold text-[#d99a36]">
              Capabilities
            </p>
            <ul className="space-y-2 text-xs uppercase tracking-wider text-slate-300 font-sans">
              <li>
                <Link
                  href="/services/hvac"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname === "/services/hvac"
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  VRF Climate Systems
                </Link>
              </li>
              <li>
                <Link
                  href="/services/mechanical"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname === "/services/mechanical"
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  Mechanical Systems
                </Link>
              </li>
              <li>
                <Link
                  href="/services/electrical"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname === "/services/electrical"
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  Electrical Infrastructure
                </Link>
              </li>
              <li>
                <Link
                  href="/services/plumbing"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname === "/services/plumbing"
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  Plumbing &amp; Sanitation
                </Link>
              </li>
              <li>
                <Link
                  href="/services/green-environment-solutions"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname === "/services/green-environment-solutions"
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  Green Energy Retrofits
                </Link>
              </li>
            </ul>
          </div>

          {/* Portfolio & Links */}
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-widest font-bold text-[#d99a36]">
              Navigation
            </p>
            <ul className="space-y-2 text-xs uppercase tracking-wider text-slate-300 font-sans">
              <li>
                <Link
                  href="/#about"
                  className="hover:text-[#d99a36] transition-colors"
                >
                  01 Who We Are
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname.startsWith("/services")
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  02 Capabilities
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className={`hover:text-[#d99a36] transition-colors ${
                    pathname.startsWith("/projects")
                      ? "text-[#d99a36] font-semibold"
                      : ""
                  }`}
                >
                  03 Project Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/#approach"
                  className="hover:text-[#d99a36] transition-colors"
                >
                  04 Our Approach
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="hover:text-[#d99a36] transition-colors"
                >
                  05 Consultation Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Desk */}
          <div className="space-y-3 sm:col-span-2 md:col-span-2 lg:col-span-1">
            <p className="text-[11px] font-mono uppercase tracking-widest font-bold text-[#d99a36]">
              Engineering Desk
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Consult with our senior MEP engineering team regarding technical
              site specifications.
            </p>
            <div className="pt-1 space-y-2">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-1.5 text-xs text-[#d99a36] hover:text-[#f4d180] uppercase tracking-wider font-mono font-semibold break-all sm:break-normal"
              >
                <span>{SITE_CONFIG.email}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
              <a
                href={`tel:${SITE_CONFIG.phone}`}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#d99a36] font-mono font-semibold block"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{SITE_CONFIG.phone}</span>
              </a>
            </div>
            <div className="text-[11px] font-mono text-slate-400 pt-2">
              We reply within 24 hours
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4 text-center md:text-left">
          <p className="order-2 md:order-1">
            &copy; {year} Aeromax Engineering Solutions. All rights reserved.
          </p>
          <div className="order-1 md:order-2 flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2 font-mono text-[10px] sm:text-[11px]">
            <span className="text-slate-400">Government &amp; NBC Compliant</span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="text-slate-400">Quality Tested &amp; Inspected</span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="text-[#d99a36]">Built to endure.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
