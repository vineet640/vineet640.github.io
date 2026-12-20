"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

/* Two-state toggle. Until the visitor picks one, the page follows their
   system setting, and the button shows whichever theme is in effect. */

const QUERY = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener("themechange", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("themechange", onChange);
  };
}

function getTheme(): Theme {
  const saved = document.documentElement.dataset.theme;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia(QUERY).matches ? "dark" : "light";
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  function toggle() {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    window.dispatchEvent(new Event("themechange"));
  }

  const label = theme ?? "light";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${label === "dark" ? "light" : "dark"} mode`}
      title="Change color theme"
    >
      <span className={`theme-dot theme-dot-${label}`} aria-hidden="true" />
      {label}
    </button>
  );
}
