"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/theme-context";

export function ThemeToggle({
  size = "md",
  variant = "default",
}: {
  size?: "sm" | "md";
  variant?: "default" | "minimal";
}) {
  const { theme, toggleTheme } = useTheme();

  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  if (variant === "minimal") {
    return (
      <button
        onClick={toggleTheme}
        className="p-2 rounded-lg hover:bg-[var(--slate-800)]/50 transition-colors text-[var(--slate-400)] hover:text-[var(--slate-300)]"
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
        title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      >
        {theme === "light" ? (
          <Moon className={iconSize} />
        ) : (
          <Sun className={iconSize} />
        )}
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--slate-700)] bg-[var(--admin-card)] hover:bg-[var(--admin-sidebar)] transition-all"
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {theme === "light" ? (
        <Moon className={iconSize} />
      ) : (
        <Sun className={iconSize} />
      )}
    </button>
  );
}
