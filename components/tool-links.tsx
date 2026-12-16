"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { ToolCategoryIcon } from "@/components/tool-category-icon";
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

const categories = Array.from(toolsByCategory.keys()).sort((left, right) => {
  const leftOrder = categoryOrder.indexOf(left);
  const rightOrder = categoryOrder.indexOf(right);
  return (
    (leftOrder < 0 ? categoryOrder.length : leftOrder) -
    (rightOrder < 0 ? categoryOrder.length : rightOrder)
  );
});

type ToolLinksProps = {
  mobileMenuOpen: boolean;
  onMobileMenuClose: () => void;
};

function CategoryGroups({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  return categories.map((category) => (
    <section
      aria-labelledby={`tool-category-${category.replaceAll(/[^a-z0-9]+/gi, "-")}`}
      className="min-w-0"
      key={category}
    >
      <div className="mb-2 flex items-center gap-2.5 px-2">
        <ToolCategoryIcon category={category} className="h-9 w-9 rounded-xl" />
        <h2
          className="text-sm font-bold text-ink"
          id={`tool-category-${category.replaceAll(/[^a-z0-9]+/gi, "-")}`}
        >
          {category}
        </h2>
      </div>
      <ul className="space-y-0.5">
        {(toolsByCategory.get(category) ?? []).map((tool) => {
          const href = `/tools/${tool.slug}`;
          const isActive = pathname === href;
          return (
            <li key={tool.slug}>
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-touch items-center rounded-control px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-link ${
                  isActive
                    ? "bg-accent-soft font-semibold text-accent-link"
                    : "text-ink-muted hover:bg-panel-soft hover:text-ink"
                }`}
                href={href}
                onClick={onNavigate}
              >
                {tool.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}

export function ToolLinks({
  mobileMenuOpen,
  onMobileMenuClose,
}: ToolLinksProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleSearchFocus(event: FocusEvent) {
      if (
        event.target instanceof HTMLInputElement &&
        event.target.classList.contains("ui-search")
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("focusin", handleSearchFocus);
    return () => document.removeEventListener("focusin", handleSearchFocus);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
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

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onMobileMenuClose();
        return;
      }

      if (event.key === "Tab") {
        const focusableElements =
          mobileDialogRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])',
          );
        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [mobileMenuOpen, onMobileMenuClose]);

  return (
    <>
      <nav
        aria-label="Tool navigation"
        className="relative hidden border-t border-line md:block"
        ref={navRef}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <button
            aria-controls="all-tools-menu"
            aria-expanded={isOpen}
            className={`inline-flex min-h-touch items-center gap-2 rounded-control px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-link ${
              isOpen
                ? "bg-accent-soft text-accent-link"
                : "text-ink-muted hover:bg-panel-soft hover:text-ink"
            }`}
            onClick={() => setIsOpen((current) => !current)}
            ref={triggerRef}
            type="button"
          >
            All tools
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
        </div>
        {isOpen ? (
          <div
            className="absolute left-0 right-0 top-full z-50 border-y border-line bg-panel shadow-xl"
            id="all-tools-menu"
          >
            <div className="mx-auto grid max-h-[min(70vh,42rem)] max-w-7xl grid-cols-2 gap-x-5 gap-y-6 overflow-y-auto p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-4">
              <CategoryGroups
                onNavigate={() => setIsOpen(false)}
                pathname={pathname}
              />
            </div>
          </div>
        ) : null}
      </nav>

      {mobileMenuOpen ? (
        createPortal(
          <div
            aria-label="All tools navigation"
            aria-modal="true"
            className="fixed inset-0 z-[60] overflow-y-auto bg-canvas md:hidden"
            id="mobile-tools-menu"
            ref={mobileDialogRef}
            role="dialog"
          >
            <div className="mx-auto min-h-full max-w-3xl px-4 pb-8 pt-4 sm:px-6">
              <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-link">
                    Browse
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink">All tools</h2>
                </div>
                <button
                  aria-label="Close navigation drawer"
                  className="ui-button ui-button--secondary h-11 w-11 p-0"
                  onClick={onMobileMenuClose}
                  ref={closeRef}
                  type="button"
                >
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <path
                      d="m5 5 10 10M15 5 5 15"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                </button>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <CategoryGroups
                  onNavigate={onMobileMenuClose}
                  pathname={pathname}
                />
              </div>
            </div>
          </div>,
          document.body,
        )
      ) : null}
    </>
  );
}
