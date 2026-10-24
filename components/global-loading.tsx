"use client";

import { Activity, Wind, Gauge, Loader2 } from "lucide-react";

type LoadingVariant = "spinner" | "image" | "card" | "page";
type LoadingSize = "sm" | "md" | "lg";
type LoadingIcon = "activity" | "wind" | "gauge" | "loader";

interface GlobalLoadingProps {
  variant?: LoadingVariant;
  size?: LoadingSize;
  message?: string;
  icon?: LoadingIcon;
}

const iconMap = {
  activity: Activity,
  wind: Wind,
  gauge: Gauge,
  loader: Loader2,
};

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

export function GlobalLoading({
  variant = "spinner",
  size = "md",
  message,
  icon = "activity",
}: GlobalLoadingProps) {
  const Icon = iconMap[icon];
  const iconSize = sizeClasses[size];

  if (variant === "spinner") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-4">
        <Icon
          className={`${iconSize} animate-pulse text-[var(--amber)]`}
          aria-hidden="true"
        />
        {message && (
          <p className="text-sm text-[var(--muted)] font-mono tracking-wide">
            {message}
          </p>
        )}
      </div>
    );
  }

  if (variant === "image") {
    return (
      <div className="relative w-full h-full bg-[var(--muted-bg)] overflow-hidden">
        <div className="skeleton absolute inset-0" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon
            className={`${iconSize} animate-pulse text-[var(--amber)] opacity-50`}
            aria-hidden="true"
          />
        </div>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div className="w-full rounded-lg bg-[var(--card)] p-6 space-y-4">
        <div className="skeleton h-48 w-full rounded-md" />
        <div className="space-y-2">
          <div className="skeleton h-4 w-3/4 rounded" />
          <div className="skeleton h-4 w-1/2 rounded" />
        </div>
      </div>
    );
  }

  if (variant === "page") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--background)] bg-opacity-80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <Wind
              className="h-12 w-12 text-[var(--amber)] animate-pulse"
              aria-hidden="true"
            />
            <Gauge
              className="h-8 w-8 text-[var(--amber)] opacity-50 absolute -bottom-2 -right-2 animate-pulse"
              style={{ animationDelay: "0.5s" }}
              aria-hidden="true"
            />
          </div>
          {message && (
            <p className="text-lg font-mono tracking-wider text-[var(--foreground)]">
              {message}
            </p>
          )}
        </div>
      </div>
    );
  }

  return null;
}
