import Link from "next/link";
import { ToolCategoryIcon } from "@/components/tool-category-icon";
import type { Tool } from "@/lib/tools";

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      className="group flex min-h-48 flex-col rounded-2xl border border-line bg-panel p-5 shadow-[0_5px_18px_rgba(32,54,39,0.035)] transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_14px_30px_rgba(32,54,39,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      href={`/tools/${tool.slug}`}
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
  );
}
