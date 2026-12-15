"use client";

import Link from "next/link";
import { useState } from "react";
import { ToolCategoryIcon } from "@/components/tool-category-icon";
import { filterToolsByQuery, type Tool } from "@/lib/tools";

const categoryOrder = [
  "PDF",
  "Images",
  "Calculators",
  "Date & time",
  "Conversion",
  "Security",
  "Utilities",
];

export function ToolsDirectory({ tools }: { tools: readonly Tool[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const searchTerm = query.trim().toLowerCase();
  const categories = Array.from(new Set(tools.map((tool) => tool.category))).sort(
    (left, right) => {
      const leftOrder = categoryOrder.indexOf(left);
      const rightOrder = categoryOrder.indexOf(right);
      return (
        (leftOrder < 0 ? categoryOrder.length : leftOrder) -
        (rightOrder < 0 ? categoryOrder.length : rightOrder)
      );
    },
  );
  const searchedTools = filterToolsByQuery(tools, query);
  const filteredTools =
    activeCategory === "All"
      ? searchedTools
      : searchedTools.filter((tool) => tool.category === activeCategory);

  function clearFilters() {
    setQuery("");
    setActiveCategory("All");
  }

  return (
    <section
      className="scroll-mt-32 pb-16 pt-12 sm:pb-20 sm:pt-14"
      id="tools"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">
            Browse the collection
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-ink sm:text-4xl">
            What can we help with?
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
            Pick a tool, add your file or details, and get a result in seconds.
          </p>
        </div>
        <p
          aria-live="polite"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-panel px-3.5 py-2 text-sm font-medium text-ink-muted shadow-sm"
        >
          <span className="h-2 w-2 rounded-full bg-accent" />
          {filteredTools.length}{" "}
          {filteredTools.length === 1 ? "tool" : "tools"}
          {searchTerm || activeCategory !== "All" ? " found" : " available"}
        </p>
      </div>

      <label className="relative mt-6 block max-w-2xl">
        <span className="sr-only">Search tools</span>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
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
          aria-controls="tool-grid"
          className="block w-full rounded-2xl border border-line bg-panel py-3.5 pl-12 pr-4 text-sm text-ink shadow-[0_4px_18px_rgba(32,54,39,0.04)] outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Search by tool or task"
          type="search"
          value={query}
        />
      </label>

      <div
        aria-label="Filter tools by category"
        className="tool-links-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2"
        role="group"
      >
        {["All", ...categories].map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              aria-pressed={isActive}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${
                isActive
                  ? "border-accent bg-accent text-white shadow-sm"
                  : "border-line bg-panel text-ink-muted hover:border-accent-border hover:bg-accent-soft hover:text-accent-link"
              }`}
              key={category}
              onClick={() => setActiveCategory(category)}
              type="button"
            >
              {category}
            </button>
          );
        })}
      </div>

      {filteredTools.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-line bg-panel/70 px-6 py-12 text-center">
          <p className="text-base font-semibold text-ink">
            No matches just yet
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Try another search or choose a different category.
          </p>
          <button
            className="mt-4 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            onClick={clearFilters}
            type="button"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          id="tool-grid"
        >
          {filteredTools.map((tool) => (
            <Link
              className="group flex min-h-48 flex-col rounded-2xl border border-line bg-panel p-5 shadow-[0_5px_18px_rgba(32,54,39,0.035)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_14px_30px_rgba(32,54,39,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              href={`/tools/${tool.slug}`}
              key={tool.slug}
            >
              <div className="flex items-center justify-between gap-3">
                <ToolCategoryIcon
                  category={tool.category}
                  className="h-11 w-11 rounded-xl"
                />
                <span className="rounded-full bg-panel-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-soft">
                  {tool.category}
                </span>
              </div>
              <h3 className="mt-4 text-[17px] font-bold tracking-tight text-ink">
                {tool.name}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-600">
                {tool.description}
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold text-indigo-700">
                Open tool
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
