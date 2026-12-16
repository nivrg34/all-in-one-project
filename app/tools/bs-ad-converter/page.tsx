import { BsDateConverter } from "@/components/bs-date-converter";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";
import { BS_AD_RANGE } from "@/lib/bs-date-converter";

const tool = getToolBySlug("bs-ad-converter");

export const metadata = getToolMetadata(tool);

export default function BsAdConverterPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "What dates are supported?",
          answer: `BS ${BS_AD_RANGE.bsStart} through ${BS_AD_RANGE.bsEnd}, corresponding to AD ${BS_AD_RANGE.adStart} through ${BS_AD_RANGE.adEnd}. Dates outside this range are rejected.`,
        },
        {
          question: "Where does the month-length data come from?",
          answer:
            "The table is adapted from the community-maintained subeshb1/Nepali-Date project and cross-checked against its conversion tests. It is not an official government calendar.",
        },
      ]}
      howTo={[
        "Choose BS or AD as the date system.",
        "Select a year, month, and day within the supported range.",
        "See the matching date in both calendars update automatically.",
      ]}
      title={tool.name}
      toolArea={<BsDateConverter />}
    />
  );
}
