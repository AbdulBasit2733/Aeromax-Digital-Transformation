import * as React from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** Shared admin page header: consistent spacing on every breakpoint. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-deep-purple/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1">
        <span className="block text-[11px] font-mono font-bold uppercase tracking-widest text-vibrant-purple">
          {eyebrow}
        </span>
        <h1 className="break-words text-2xl font-display font-extrabold tracking-tight text-deep-purple sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-xs text-deep-purple/65 sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {children}
        </div>
      )}
    </div>
  );
}
