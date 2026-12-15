"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { tools } from "@/lib/tools";

const categoryOrder = [
  "Calculators",
  "Date & time",
  "Conversion",
  "Images",
  "PDF",
  "Security",
  "Utilities",
];

const toolsByCategory = tools.reduce<Map<string, typeof tools>>(
  (groups, tool) => {
    const categoryTools = groups.get(tool.category) ?? [];
    groups.set(tool.category, [...categoryTools, tool]);
    return groups;
  },
  new Map(),
);

const categories = Array.from(toolsByCategory.keys()).sort(
  (left, right) =>
    categoryOrder.indexOf(left) - categoryOrder.indexOf(right),
);

export function ToolLinks() {
  const pathname = usePathname();
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openCategory) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setOpenCategory(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenCategory(null);
        navRef.current
          ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openCategory]);

  return (
    <nav
      aria-label="Tools"
      className="relative border-t border-line"
      ref={navRef}
    >
      <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-1 px-4 py-2 sm:justify-start sm:px-8">
        <li className="shrink-0">
          <Link
            className="inline-flex whitespace-nowrap rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-white hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            href="/#tools"
          >
            All tools
          </Link>
        </li>
        {categories.map((category) => {
          const categoryTools = toolsByCategory.get(category) ?? [];
          const isOpen = openCategory === category;
          const isActive = categoryTools.some(
            (tool) => pathname === `/tools/${tool.slug}`,
          );
          const menuId = `tool-menu-${category
            .toLowerCase()
            .replaceAll(/[^a-z0-9]+/g, "-")}`;

          return (
            <li className="relative shrink-0" key={category}>
              <button
                aria-controls={menuId}
                aria-expanded={isOpen}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  isActive || isOpen
                    ? "bg-accent-soft text-accent-link"
                    : "text-ink-muted hover:bg-panel-soft hover:text-ink"
                }`}
                onClick={() =>
                  setOpenCategory((current) =>
                    current === category ? null : category,
                  )
                }
                type="button"
              >
                {category}
                <svg
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform duration-150 ${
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
                  className="absolute left-0 top-full z-50 mt-2 min-w-56 rounded-2xl border border-line bg-panel p-2 shadow-xl"
                  id={menuId}
                >
                  <p className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-soft">
                    {category}
                  </p>
                  {categoryTools.map((tool) => {
                    const href = `/tools/${tool.slug}`;
                    const isToolActive = pathname === href;

                    return (
                      <Link
                        aria-current={isToolActive ? "page" : undefined}
                        className={`block whitespace-nowrap rounded-xl px-3 py-2 text-sm transition-colors ${
                          isToolActive
                            ? "bg-accent-soft font-semibold text-accent-link"
                            : "text-ink-muted hover:bg-panel-soft hover:text-ink"
                        }`}
                        href={href}
                        key={tool.slug}
                      >
                        {tool.name}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
