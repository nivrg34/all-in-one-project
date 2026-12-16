import Link from "next/link";
import type { ReactNode } from "react";
import { RecordRecentTool } from "@/components/recent-tools";
import { ToolCategoryIcon } from "@/components/tool-category-icon";
import { tools } from "@/lib/tools";

type FAQ = {
  question: string;
  answer: string;
};

type ToolPageProps = {
  title: string;
  description: string;
  category: string;
  toolArea: ReactNode;
  howTo: readonly string[];
  faqs: readonly FAQ[];
};

function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      dangerouslySetInnerHTML={{ __html: json }}
      type="application/ld+json"
    />
  );
}

export function ToolLayout({
  title,
  description,
  category,
  toolArea,
  howTo,
  faqs,
}: ToolPageProps) {
  const currentTool = tools.find((tool) => tool.name === title);
  const relatedTools = tools
    .filter((tool) => tool.slug !== currentTool?.slug)
    .sort(
      (left, right) =>
        Number(right.category === category) - Number(left.category === category),
    )
    .slice(0, 3);
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
  const howToStructuredData = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: title,
    description,
    step: howTo.map((text, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: `Step ${index + 1}`,
      text,
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-page-gutter py-8 sm:py-11">
      <JsonLd data={faqStructuredData} />
      <JsonLd data={howToStructuredData} />
      {currentTool ? <RecordRecentTool slug={currentTool.slug} /> : null}
      <nav
        aria-label="Breadcrumb"
        className="inline-flex min-h-touch max-w-full items-center gap-2 rounded-pill border border-line bg-panel/80 px-3.5 py-2 text-label font-medium text-ink-soft shadow-sm"
      >
        <Link className="inline-flex min-h-touch items-center rounded-control px-1 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-link" href="/#tools">
          All tools
        </Link>
        <span aria-hidden="true" className="text-slate-300">
          ›
        </span>
        <span className="truncate">{category}</span>
        <span aria-hidden="true" className="text-slate-300">
          ›
        </span>
        <span aria-current="page" className="truncate font-semibold text-slate-800">
          {title}
        </span>
      </nav>

      <header className="mt-8 flex max-w-4xl items-start gap-4 sm:mt-10 sm:gap-5">
        <ToolCategoryIcon
          category={category}
          className="h-12 w-12 rounded-2xl sm:h-14 sm:w-14"
        />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
            {category}
          </p>
          <h1 className="mt-1.5 text-page-title font-bold leading-tight tracking-[-0.04em] text-ink">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            {description}
          </p>
        </div>
      </header>

      <div className="mt-8 sm:mt-10">{toolArea}</div>

      <div className="mt-14 grid gap-5 border-t border-line pt-10 md:grid-cols-2">
        <section
          aria-labelledby="how-it-works-heading"
          className="ui-card"
        >
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
            Quick guide
          </p>
          <h2
            className="mt-2 text-section-title font-bold tracking-tight text-ink"
            id="how-it-works-heading"
          >
            How it works
          </h2>
          <ol className="mt-6 space-y-4">
            {howTo.map((step, index) => (
              <li className="flex gap-3.5" key={step}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
                  {index + 1}
                </span>
                <p className="pt-1 text-sm leading-6 text-slate-600">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="ui-card"
        >
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
            Good to know
          </p>
          <h2
            className="mt-2 text-section-title font-bold tracking-tight text-ink"
            id="faq-heading"
          >
            Frequently asked questions
          </h2>
          <div className="mt-5 divide-y divide-line">
            {faqs.map((faq) => (
              <details className="group py-4" key={faq.question}>
                <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-800 marker:content-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-link">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="text-lg font-normal text-indigo-600 transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 pr-6 text-sm leading-6 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section
        aria-labelledby="related-tools-heading"
        className="mt-14 border-t border-line pt-10"
      >
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-accent-link">
          Keep exploring
        </p>
        <h2
          className="mt-2 text-section-title font-bold tracking-tight text-ink"
          id="related-tools-heading"
        >
          Related tools
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {relatedTools.map((tool) => (
            <Link
              className="group flex min-h-28 items-center gap-3 rounded-card border border-line bg-panel p-4 shadow-control transition hover:-translate-y-0.5 hover:border-accent-border hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-link"
              href={`/tools/${tool.slug}`}
              key={tool.slug}
            >
              <ToolCategoryIcon
                category={tool.category}
                className="h-11 w-11 rounded-xl"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-ink group-hover:text-accent-link">
                  {tool.name}
                </span>
                <span className="mt-1 block line-clamp-2 text-xs leading-5 text-ink-muted">
                  {tool.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export const ToolPage = ToolLayout;
