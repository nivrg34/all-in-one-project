import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "@/components/tool-controls";

type ResultCardProps = {
  title: string;
  description: string;
  children?: ReactNode;
  emptyState?: string;
  copyText?: string;
  onReset?: () => void;
  resetLabel?: string;
};

export function ResultCard({
  title,
  description,
  children,
  emptyState,
  copyText,
  onReset,
  resetLabel = "Reset",
}: ResultCardProps) {
  const [copyStatus, setCopyStatus] = useState<{
    text: string;
    message: string;
  } | null>(null);
  const hasResult = children !== null && children !== undefined;

  async function copyResult() {
    if (!copyText) return;
    if (!navigator.clipboard?.writeText) {
      setCopyStatus({
        text: copyText,
        message: "Clipboard is unavailable. Select and copy the result.",
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(copyText);
      setCopyStatus({ text: copyText, message: "Result copied." });
    } catch (error) {
      console.error("Could not copy the result to the clipboard.", error);
      setCopyStatus({
        text: copyText,
        message: "Copy was blocked. Select and copy the result.",
      });
    }
  }

  return (
    <section aria-live="polite" className="ui-card">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 flex h-2.5 w-2.5 shrink-0 rounded-full bg-accent ring-4 ring-accent-soft"
        />
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-950">{title}</h3>
          {hasResult ? (
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {hasResult ? (
        <div className="mt-5">{children}</div>
      ) : (
        <div className="mt-5 flex min-h-24 items-center gap-3 rounded-control border border-dashed border-line bg-panel-soft/70 px-4 py-4">
          <svg
            aria-hidden="true"
            className="h-6 w-6 shrink-0 text-accent-link"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M12 3.5 14.5 9.5 20.5 12l-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5 2.5-6Z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.6"
            />
            <path
              d="m19 3 .7 1.8 1.8.7-1.8.7L19 8l-.7-1.8-1.8-.7 1.8-.7L19 3Z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.3"
            />
          </svg>
          <p className="text-sm leading-6 text-ink-muted">
            {emptyState ?? description}
          </p>
        </div>
      )}
      {copyText || onReset ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {copyText ? (
            <Button onClick={copyResult} variant="secondary">
              Copy result
            </Button>
          ) : null}
          {onReset ? (
            <Button onClick={onReset} variant="ghost">
              {resetLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
      {copyText && copyStatus?.text === copyText ? (
        <p aria-live="polite" className="mt-3 text-sm text-ink-muted" role="status">
          {copyStatus.message}
        </p>
      ) : null}
    </section>
  );
}
