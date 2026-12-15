import Link from "next/link";
import type { ReactNode } from "react";
import { ToolCategoryIcon } from "@/components/tool-category-icon";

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

export function ToolPage({
  title,
  description,
  category,
  toolArea,
  howTo,
  faqs,
}: ToolPageProps) {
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
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-11">
      <JsonLd data={faqStructuredData} />
      <JsonLd data={howToStructuredData} />
      <nav
        aria-label="Breadcrumb"
        className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-panel/80 px-3.5 py-2 text-xs font-medium text-slate-500 shadow-sm sm:text-sm"
      >
        <Link className="hover:text-indigo-700" href="/#tools">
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
          <h1 className="mt-1.5 text-3xl font-bold leading-tight tracking-[-0.04em] text-ink sm:text-5xl">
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
          aria-labelledby="how-to-heading"
          className="rounded-3xl border border-line bg-panel p-6 shadow-[0_5px_20px_rgba(32,54,39,0.035)] sm:p-8"
        >
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
            Quick guide
          </p>
          <h2
            className="mt-2 text-2xl font-bold tracking-tight text-ink"
            id="how-to-heading"
          >
            How to use it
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
          className="rounded-3xl border border-line bg-panel p-6 shadow-[0_5px_20px_rgba(32,54,39,0.035)] sm:p-8"
        >
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
            Good to know
          </p>
          <h2
            className="mt-2 text-2xl font-bold tracking-tight text-ink"
            id="faq-heading"
          >
            Frequently asked questions
          </h2>
          <div className="mt-5 divide-y divide-line">
            {faqs.map((faq) => (
              <details className="group py-4" key={faq.question}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-800 marker:content-none">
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
    </div>
  );
}
