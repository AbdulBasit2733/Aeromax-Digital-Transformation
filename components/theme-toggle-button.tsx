"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/theme-context";

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--amber)] text-[var(--deep)] shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[var(--amber)] focus:ring-offset-2"
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
    >
      {theme === "light" ? (
        <Moon className="h-6 w-6 transition-transform duration-300" />
      ) : (
        <Sun className="h-6 w-6 transition-transform duration-300 rotate-180" />
      )}
    </button>
  );
}
