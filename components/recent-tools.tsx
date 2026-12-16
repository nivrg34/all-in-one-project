"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ToolCard } from "@/components/tool-card";
import { tools } from "@/lib/tools";

const storageKey = "handy-tools:recent-tools";
const emptyTools: readonly string[] = [];
const listeners = new Set<() => void>();
let recentToolSlugs: readonly string[] = emptyTools;
let recentToolsLoaded = false;

function readRecentTools(): string[] {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      console.warn("Ignoring invalid saved recently used tools.");
      return [];
    }

    const validSlugs = parsed.filter(
      (slug): slug is string =>
        typeof slug === "string" &&
        tools.some((tool) => tool.slug === slug),
    );
    if (validSlugs.length !== parsed.length) {
      console.warn("Ignoring unknown entries in recently used tools.");
    }
    return [...new Set(validSlugs)].slice(0, 6);
  } catch (error) {
    console.error("Could not read recently used tools.", error);
    return [];
  }
}

function notifyRecentToolsChanged() {
  for (const listener of listeners) listener();
}

function subscribeToRecentTools(listener: () => void) {
  listeners.add(listener);
  if (!recentToolsLoaded) {
    recentToolSlugs = readRecentTools();
    recentToolsLoaded = true;
    notifyRecentToolsChanged();
  }
  return () => listeners.delete(listener);
}

function getRecentToolsSnapshot() {
  return recentToolSlugs;
}

function getServerRecentToolsSnapshot() {
  return emptyTools;
}

function recordRecentTool(slug: string) {
  const currentTools = recentToolsLoaded
    ? recentToolSlugs
    : readRecentTools();
  recentToolSlugs = [
    slug,
    ...currentTools.filter((currentSlug) => currentSlug !== slug),
  ].slice(0, 6);
  recentToolsLoaded = true;

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(recentToolSlugs));
  } catch (error) {
    console.error("Could not save recently used tools.", error);
  }
  notifyRecentToolsChanged();
}

export function RecordRecentTool({ slug }: { slug: string }) {
  useEffect(() => recordRecentTool(slug), [slug]);
  return null;
}

export function RecentlyUsedTools() {
  const recentSlugs = useSyncExternalStore(
    subscribeToRecentTools,
    getRecentToolsSnapshot,
    getServerRecentToolsSnapshot,
  );
  const recentTools = recentSlugs
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter((tool) => tool !== undefined)
    .slice(0, 4);

  return (
    <section aria-labelledby="recent-tools-heading">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-accent-link">
        Pick up where you left off
      </p>
      <h2
        className="mt-2 text-2xl font-bold tracking-tight text-ink"
        id="recent-tools-heading"
      >
        Recently used
      </h2>
      {recentTools.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recentTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-card border border-dashed border-line bg-panel/70 px-4 py-5 text-sm leading-6 text-ink-muted">
          Tools you visit will appear here for quick access.
        </p>
      )}
    </section>
  );
}
