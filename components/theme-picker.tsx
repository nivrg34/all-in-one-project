"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const themes = ["sage", "midnight", "ocean", "plum"] as const;
type Theme = (typeof themes)[number];
const storageKey = "handy-tools-theme";
let activeTheme: Theme = "sage";
const subscribers = new Set<() => void>();

const themeLabels: Record<Theme, string> = {
  sage: "Sage",
  midnight: "Midnight",
  ocean: "Ocean",
  plum: "Plum",
};

const themeSwatches: Record<Theme, string> = {
  sage: "#378a5d",
  midnight: "#287446",
  ocean: "#367f9f",
  plum: "#795793",
};

function isTheme(value: string | null): value is Theme {
  return themes.some((theme) => theme === value);
}

function getThemeSnapshot(): Theme {
  return activeTheme;
}

function getServerThemeSnapshot(): Theme {
  return "sage";
}

function subscribeToTheme(subscriber: () => void) {
  subscribers.add(subscriber);
  return () => subscribers.delete(subscriber);
}

function notifyThemeSubscribers() {
  for (const subscriber of subscribers) subscriber();
}

function syncThemeFromStorage() {
  try {
    const storedTheme = window.localStorage.getItem(storageKey);
    activeTheme = isTheme(storedTheme) ? storedTheme : "sage";
  } catch (error) {
    console.error("Could not read the saved color theme.", error);
  }
  document.documentElement.dataset.theme = activeTheme;
  notifyThemeSubscribers();
}

function setActiveTheme(theme: Theme) {
  activeTheme = theme;
  document.documentElement.dataset.theme = theme;
  notifyThemeSubscribers();
}

export function ThemePicker() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const [notice, setNotice] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    syncThemeFromStorage();
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        syncThemeFromStorage();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !pickerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function changeTheme(nextTheme: Theme) {
    setActiveTheme(nextTheme);
    setIsOpen(false);
    setNotice("");
    try {
      window.localStorage.setItem(storageKey, nextTheme);
    } catch {
      setNotice("Theme changed, but this browser could not save the choice.");
    }
  }

  return (
    <div className="relative" ref={pickerRef}>
      <button
        aria-controls="theme-options"
        aria-expanded={isOpen}
        aria-label={`Color theme: ${themeLabels[theme]}`}
        className="inline-flex min-w-32 items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-sm font-semibold text-ink shadow-sm hover:border-accent-border hover:bg-panel-soft hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
        type="button"
      >
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-accent-border ring-offset-2 ring-offset-panel"
          style={{ backgroundColor: themeSwatches[theme] }}
        />
        <span>{themeLabels[theme]}</span>
        <svg
          aria-hidden="true"
          className={`ml-auto h-4 w-4 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 20 20"
        >
          <path
            d="m5 7.5 5 5 5-5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </button>
      {isOpen ? (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-44 rounded-2xl border border-line bg-panel p-1.5 shadow-xl"
          id="theme-options"
        >
          {themes.map((option) => (
            <button
              aria-pressed={theme === option}
              className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600 ${
                theme === option
                  ? "bg-accent-soft font-semibold text-accent-link"
                  : "text-ink-muted hover:bg-panel-soft hover:text-ink"
              }`}
              key={option}
              onClick={() => changeTheme(option)}
              type="button"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 shrink-0 rounded-full ring-1 ring-line"
                style={{ backgroundColor: themeSwatches[option] }}
              />
              <span>{themeLabels[option]}</span>
              {theme === option ? (
                <svg
                  aria-hidden="true"
                  className="ml-auto h-4 w-4"
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <path
                    d="m4.5 10 3.5 3.5 7.5-7.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
      {notice ? (
        <span
          aria-live="polite"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-line bg-panel p-3 text-xs font-medium text-ink-muted shadow-lg"
          role="status"
        >
          {notice}
        </span>
      ) : null}
    </div>
  );
}
