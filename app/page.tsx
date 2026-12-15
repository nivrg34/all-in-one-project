import type { Metadata } from "next";
import Link from "next/link";
import { ToolsDirectory } from "@/components/tools-directory";
import { siteUrl } from "@/lib/site-url";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free Online Tools | Handy Tools",
  description:
    "Use free browser-based calculators, image tools, PDF utilities, and converters. Your files stay on your device.",
  alternates: { canonical: new URL("/", siteUrl) },
  openGraph: {
    title: "Free Online Tools | Handy Tools",
    description:
      "Use free browser-based calculators, image tools, PDF utilities, and converters. Your files stay on your device.",
    type: "website",
    url: new URL("/", siteUrl),
  },
};

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <section className="home-hero relative mt-5 overflow-hidden rounded-[2rem] border px-6 py-10 sm:mt-7 sm:px-10 sm:py-12 lg:px-14">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-panel/75 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-accent-link shadow-sm">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#df9e65]"
            />
            Free tools, ready when you are
          </p>
          <h1 className="text-[2.65rem] font-bold leading-[1.04] tracking-[-0.055em] text-ink sm:text-6xl">
            Everyday tasks,
            <span className="mt-1 block text-accent-link">made easier.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
            Helpful tools for documents, images, dates, and calculations.
            Everything runs in your browser, with no account required.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(36,111,74,0.2)] transition hover:-translate-y-0.5 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                href="#tools"
              >
                Browse all tools
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <path
                    d="M4.5 10h11m-4.5-4.5L15.5 10 11 14.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                </svg>
              </Link>
              <span className="inline-flex items-center gap-2 px-2 text-sm font-medium text-ink-muted">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-accent-link"
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <path
                    d="m5 10 3.2 3.2L15.5 6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
                Your files stay on your device
              </span>
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="mr-1 font-medium text-ink-soft">Quick starts</span>
            <Link
              className="rounded-full border border-line bg-panel/80 px-3.5 py-2 font-semibold text-ink-muted hover:border-accent-border hover:bg-panel hover:text-accent-link"
              href="/tools/pdf-merge"
            >
              Merge PDFs
            </Link>
            <Link
              className="rounded-full border border-line bg-panel/80 px-3.5 py-2 font-semibold text-ink-muted hover:border-accent-border hover:bg-panel hover:text-accent-link"
              href="/tools/bs-ad-converter"
            >
              Convert BS / AD dates
            </Link>
            <Link
              className="rounded-full border border-line bg-panel/80 px-3.5 py-2 font-semibold text-ink-muted hover:border-accent-border hover:bg-panel hover:text-accent-link"
              href="/tools/image-optimizer"
            >
              Compress an image
            </Link>
          </div>
        </div>
      </section>

      <ToolsDirectory tools={tools} />
    </div>
  );
}
