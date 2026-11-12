"use client";

import * as React from "react";
import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  /** Used for the tooltip (title) and accessible name (aria-label). */
  label: string;
  tone?: "default" | "primary" | "danger" | "success";
  /** Show the text label next to the icon from the `sm` breakpoint up. */
  showLabel?: boolean;
  loading?: boolean;
}

const toneStyles: Record<NonNullable<IconButtonProps["tone"]>, string> = {
  default:
    "border border-deep-purple/15 bg-white text-deep-purple/80 hover:border-vibrant-purple hover:text-vibrant-purple hover:bg-soft-lavender/20",
  primary:
    "border border-transparent bg-deep-purple text-warm-cream hover:bg-vibrant-purple hover:shadow-pill",
  danger:
    "border border-deep-purple/15 bg-white text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700",
  success:
    "border border-deep-purple/15 bg-white text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50",
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon: Icon,
      label,
      tone = "default",
      showLabel = false,
      loading = false,
      className,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      title={label}
      aria-label={label}
      disabled={disabled || loading}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vibrant-purple/40",
        "disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
        showLabel
          ? "h-11 min-w-11 px-3 sm:h-10 sm:px-4"
          : "h-11 w-11 sm:h-9 sm:w-9",
        toneStyles[tone],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Icon className="h-4 w-4" aria-hidden="true" />
      )}
      {showLabel && <span className="hidden sm:inline">{label}</span>}
    </button>
  )
);
IconButton.displayName = "IconButton";
