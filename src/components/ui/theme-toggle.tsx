"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="px-3 py-2 rounded-xl bg-white dark:bg-gray-900 shadow hover:shadow-md"
      aria-label="Basculer thème"
    >
      {theme === "dark" ? "🌞" : "🌙"}
    </button>
  );
}
