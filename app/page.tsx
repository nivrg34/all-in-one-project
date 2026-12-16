import type { Metadata } from "next";
import { ToolsDirectory } from "@/components/tools-directory";
import { absoluteSiteUrl } from "@/lib/site-url";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free Online Tools | Handy Tools",
  description:
    "Use free browser-based calculators, image tools, PDF utilities, and converters. Your files stay on your device.",
  alternates: { canonical: absoluteSiteUrl("/") },
  openGraph: {
    title: "Free Online Tools | Handy Tools",
    description:
      "Use free browser-based calculators, image tools, PDF utilities, and converters. Your files stay on your device.",
    type: "website",
    url: absoluteSiteUrl("/"),
  },
};

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <ToolsDirectory tools={tools} />
    </div>
  );
}
