import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "amber" | "success";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    default: "border border-deep-purple/15 bg-soft-lavender text-deep-purple font-bold uppercase",
    secondary: "border border-deep-purple/10 bg-warm-cream text-deep-purple font-semibold",
    destructive: "border-transparent bg-red-100 text-red-700 border border-red-200",
    outline: "text-deep-purple border border-deep-purple/20 font-semibold",
    amber: "border border-deep-purple/15 bg-soft-lavender text-deep-purple font-bold uppercase",
    success: "border-emerald-300/40 bg-emerald-50 text-emerald-800 border",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
