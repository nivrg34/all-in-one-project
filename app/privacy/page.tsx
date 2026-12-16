import type { Metadata } from "next";
import { sitePath } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Learn how Handy Tools handles files and information when you use its browser-based tools.",
  alternates: { canonical: sitePath("/privacy") },
  openGraph: {
    title: "Privacy | Handy Tools",
    description:
      "Learn how Handy Tools handles files and information when you use its browser-based tools.",
    type: "website",
    url: sitePath("/privacy"),
  },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
        Your privacy
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
        Privacy
      </h1>
      <p className="mt-5 text-base leading-7 text-slate-600">
        Files you select for Handy Tools are processed in your browser and are
        not uploaded to our application. Image tools use your browser locally,
        and PDF tools use pdf-lib locally. Generated files are created on your
        device for you to download.
      </p>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          What the site receives
        </h2>
        <p className="text-sm leading-7 text-slate-600">
          The site does not send selected image or PDF contents to an
          application server. As with any website, your hosting provider may
          receive ordinary connection data when your browser requests pages and
          assets, such as your IP address and browser information. This is
          separate from the files you process.
        </p>
      </section>

      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Your responsibility
        </h2>
        <p className="text-sm leading-7 text-slate-600">
          Processing happens on your device, so large files may use substantial
          memory or be limited by your browser. Downloaded files are saved using
          your browser&apos;s normal download behavior. Avoid using a shared
          device for sensitive files, and remove downloaded copies when you no
          longer need them.
        </p>
      </section>
    </article>
  );
}
