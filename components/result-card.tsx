import type { ReactNode } from "react";

type ResultCardProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function ResultCard({
  title,
  description,
  children,
}: ResultCardProps) {
  return (
    <section
      aria-live="polite"
      className="rounded-3xl border border-line bg-panel p-5 shadow-[0_8px_28px_rgba(32,54,39,0.045)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-50"
        />
        <div>
          <h3 className="font-semibold text-slate-950">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}
