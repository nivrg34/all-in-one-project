"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { filterToolsByQuery, tools } from "@/lib/tools";

export function ToolSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = query.trim() ? filterToolsByQuery(tools, query) : [];
  const visibleResults = results.slice(0, 7);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      const target = event.target;
      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      const isSearchShortcut =
        event.key === "/" ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k");
      const modalIsOpen = document.querySelector('[aria-modal="true"]');

      if (isSearchShortcut && !isEditing && !modalIsOpen) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="relative block">
        <span className="sr-only">Search tools by name or category</span>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft"
          fill="none"
          viewBox="0 0 20 20"
        >
          <circle
            cx="8.7"
            cy="8.7"
            r="5.7"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="m13 13 4 4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.6"
          />
        </svg>
        <input
          aria-controls="global-tool-search-results"
          autoComplete="off"
          className="ui-search"
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search tools"
          ref={inputRef}
          type="search"
          value={query}
        />
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-control border border-line bg-panel-soft px-1.5 py-0.5 text-xs text-ink-soft sm:inline"
        >
          /
        </kbd>
      </label>

      {isOpen && query.trim() ? (
        <div
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-card border border-line bg-panel shadow-xl"
          id="global-tool-search-results"
          role="region"
          aria-label="Tool search results"
        >
          {visibleResults.length ? (
            <ul className="max-h-80 overflow-y-auto p-1.5">
              {visibleResults.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    className="flex min-h-touch items-center justify-between gap-3 rounded-control px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-panel-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-link"
                    href={`/tools/${tool.slug}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="min-w-0 truncate font-medium">
                      {tool.name}
                    </span>
                    <span className="shrink-0 text-xs text-ink-soft">
                      {tool.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-5 text-sm text-ink-muted" role="status">
              No tools match “{query.trim()}”.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
