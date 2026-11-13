"use client";

import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  onClick?: () => void;
}

/**
 * Shared Aeromax Engineering brand mark and wordmark used across header and footer
 * so both locations share identical markup, typography, and hover behavior.
 */
export function BrandLogo({ onClick }: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="brand group w-fit flex items-center gap-2.5 sm:gap-3 text-deep-purple transition-opacity hover:opacity-95 shrink-0"
      aria-label="Aeromax Engineering Home"
    >
      <div className="relative flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-lg bg-deep-purple text-warm-cream p-1.5 border border-deep-purple/20 group-hover:border-vibrant-purple group-hover:bg-vibrant-purple transition-colors shadow-sm">
        <Image
          src="/logo_2.webp"
          alt="Aeromax Engineering Logo"
          width={24}
          height={24}
          className="h-full w-full object-contain brightness-0 invert motion-safe:group-hover:scale-105 motion-safe:transition-transform"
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
  );
}
