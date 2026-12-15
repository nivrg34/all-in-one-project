import { DateDifferenceCalculator } from "@/components/date-difference-calculator";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("date-difference");

export const metadata = getToolMetadata(tool);

export default function DateDifferencePage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Does date order matter?",
          answer:
            "No. The calculator reports the absolute difference, regardless of which date is entered first.",
        },
        {
          question: "How are total days counted?",
          answer:
            "Total days are the elapsed days between the dates. The starting date is not counted as an extra day.",
        },
      ]}
      howTo={[
        "Choose the first date.",
        "Choose the second date. It can be before or after the first.",
        "Select Calculate difference to see the calendar breakdown and total days.",
      ]}
      title={tool.name}
      toolArea={<DateDifferenceCalculator />}
    />
  );
}
