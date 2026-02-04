"use client"

import { useSyncExternalStore, useCallback } from "react"

function getTheme(): "dracula" | "winter" {
  if (typeof window === "undefined") return "dracula"
  return (localStorage.getItem("theme") as "dracula" | "winter") || "dracula"
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback)
  return () => window.removeEventListener("storage", callback)
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "dracula" as const)

  // Apply theme on mount via layout effect equivalent
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", theme)
  }

  const toggleTheme = useCallback(() => {
    const next = theme === "dracula" ? "winter" : "dracula"
    localStorage.setItem("theme", next)
    document.documentElement.setAttribute("data-theme", next)
    // Trigger re-render via storage event dispatch
    window.dispatchEvent(new StorageEvent("storage"))
  }, [theme])

  return (
    <button
      onClick={toggleTheme}
      className="btn btn-ghost btn-sm btn-square"
      aria-label="Toggle theme"
    >
      {theme === "dracula" ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )}
    </button>
  )
}
