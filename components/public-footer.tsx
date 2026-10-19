"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="bg-[#131726] text-white border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-2">
            <Link href="/" className="brand">
              <span className="brand-mark">A</span>
              <span className="font-sans tracking-widest text-xs font-bold uppercase text-white">
                AEROMAX<span className="brand-light"> ENGINEERING</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              Considered structural, civil, and MEP project solutions for modern infrastructure and commercial facilities.
            </p>
            <div className="pt-2 text-xs text-slate-500 font-mono">
              Aurangabad • Shendra DMIC • Waluj MIDC • Maharashtra, India
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest font-bold text-[#d99a36]">
              Navigation
            </p>
            <ul className="space-y-2 text-xs uppercase tracking-wider text-slate-300">
              <li>
                <Link href="/#about" className="hover:text-[#d99a36] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-[#d99a36] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-[#d99a36] transition-colors">
                  Projects Catalog
                </Link>
              </li>
              <li>
                <Link href="/#approach" className="hover:text-[#d99a36] transition-colors">
                  Our Approach
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct contact */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest font-bold text-[#d99a36]">
              Direct Inquiries
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ready to discuss an upcoming engineering or HVAC installation project?
            </p>
            <a
              href="mailto:hello@aeromaxengineering.com"
              className="inline-flex items-center gap-1.5 text-xs text-[#d99a36] hover:underline uppercase tracking-wider font-semibold"
            >
              hello@aeromaxengineering.com <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2025 Aeromax Engineering Solutions. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Built to endure.</span>
            <span>Security Hardened</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
