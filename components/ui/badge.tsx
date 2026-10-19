import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "amber" | "success";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    default: "border-transparent bg-[#1d2339] text-white",
    secondary: "border-transparent bg-slate-100 text-slate-800",
    destructive: "border-transparent bg-red-100 text-red-700 border border-red-200",
    outline: "text-slate-700 border border-slate-300",
    amber: "border-amber-300/40 bg-amber-50 text-amber-800 border",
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
