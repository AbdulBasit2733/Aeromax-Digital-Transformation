import * as React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/admin/icon-button";

const cardBase =
  "rounded-2xl border border-deep-purple/12 bg-white shadow-card";

/** Pulsing placeholder block. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-xl bg-deep-purple/10 motion-reduce:animate-none",
        className
      )}
    />
  );
}

/** Grid/list of skeleton cards shown while data loads. */
export function SkeletonCards({
  count = 3,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        "grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6",
        className
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn(cardBase, "space-y-3 p-4 sm:p-5")}>
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}

/** Skeleton rows for list-style content. */
export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(cardBase, "divide-y divide-deep-purple/10")}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-2 p-4 sm:p-5">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

interface StateCardProps {
  variant?: "empty" | "error";
  title: string;
  message?: string;
  onRetry?: () => void;
}

export function StateCard({
  variant = "empty",
  title,
  message,
  onRetry,
}: StateCardProps) {
  const Icon = variant === "error" ? AlertTriangle : Inbox;
  return (
    <div
      className={cn(
        cardBase,
        "flex flex-col items-center gap-3 p-6 text-center sm:p-10"
      )}
    >
      <div
        className={cn(
          "rounded-2xl p-3",
          variant === "error"
            ? "bg-red-50 text-red-600"
            : "bg-soft-lavender/40 text-deep-purple"
        )}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold text-deep-purple">{title}</p>
      {message && (
        <p className="max-w-md text-xs text-deep-purple/65">{message}</p>
      )}
      {onRetry && (
        <IconButton
          icon={RefreshCw}
          label="Retry"
          showLabel
          tone="primary"
          onClick={onRetry}
        />
      )}
    </div>
  );
}
