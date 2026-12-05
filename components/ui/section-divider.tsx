"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface SectionDividerProps {
  sectionNumber: string;
  label: string;
  icon: LucideIcon;
  subText?: string;
  className?: string;
}

export function SectionDivider({
  sectionNumber,
  label,
  icon: Icon,
  subText,
  className = "",
}: SectionDividerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`relative w-full overflow-hidden py-10 sm:py-14 select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        <div className="relative flex items-center justify-center">
          {/* Left Wing Animated Gradient Line */}
          <div className="relative flex-1 flex items-center justify-end overflow-hidden">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
              whileInView={{ opacity: 1, scaleX: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{ originX: 1 }}
              className="w-full h-px bg-gradient-to-r from-transparent via-deep-purple/20 to-vibrant-purple/60"
            />
            {/* Left Blueprint Coordinate Crosshair */}
            <div className="hidden md:flex items-center gap-1.5 ml-3 font-mono text-[9px] text-deep-purple/40 tracking-widest uppercase">
              <span>+</span>
              <span>24°N</span>
            </div>
          </div>

          {/* Center Precision Engineering Datum Badge */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
            className="mx-3 sm:mx-6 shrink-0 relative"
          >
            {/* Subtle Radiant Outer Ring */}
            <div className="absolute -inset-1 rounded-full bg-soft-lavender/30 blur-sm pointer-events-none" />

            <div className="relative inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-warm-cream border border-deep-purple/15 shadow-sm text-deep-purple">
              {/* Pulsing Micro Status Indicator */}
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vibrant-purple opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-vibrant-purple" />
              </span>

              {/* Section Index Badge */}
              <span className="font-mono text-[10px] sm:text-[11px] font-bold text-vibrant-purple tracking-wider">
                SEC {sectionNumber}
              </span>

              <span className="h-2.5 w-px bg-deep-purple/20" />

              {/* Icon */}
              <Icon className="w-3.5 h-3.5 text-deep-purple/80 shrink-0" />

              {/* Title / Label */}
              <span className="font-sans text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-deep-purple">
                {label}
              </span>

              {/* Optional Subtext / Standard Pill */}
              {subText && (
                <>
                  <span className="hidden sm:inline h-2.5 w-px bg-deep-purple/20" />
                  <span className="hidden sm:inline font-mono text-[10px] text-deep-purple/60 font-semibold tracking-wider">
                    {subText}
                  </span>
                </>
              )}
            </div>
          </motion.div>

          {/* Right Wing Animated Gradient Line */}
          <div className="relative flex-1 flex items-center justify-start overflow-hidden">
            {/* Right Blueprint Coordinate Crosshair */}
            <div className="hidden md:flex items-center gap-1.5 mr-3 font-mono text-[9px] text-deep-purple/40 tracking-widest uppercase">
              <span>54°E</span>
              <span>+</span>
            </div>
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
              whileInView={{ opacity: 1, scaleX: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{ originX: 0 }}
              className="w-full h-px bg-gradient-to-r from-vibrant-purple/60 via-deep-purple/20 to-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
