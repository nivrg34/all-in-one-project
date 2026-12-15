import { PercentageCalculator } from "@/components/percentage-calculator";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("percentage-calculator");

export const metadata = getToolMetadata(tool);

export default function PercentageCalculatorPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Can I use negative values?",
          answer:
            "Yes. Percentage-of and part-of-whole calculations accept negative values. Percentage change requires a non-zero previous value.",
        },
        {
          question: "Why can't percentage change start from zero?",
          answer:
            "The standard percentage-change formula divides by the original value, so a zero baseline has no defined percentage result.",
        },
      ]}
      howTo={[
        "Choose whether to find a percentage of a value, compare a part with a whole, or calculate a change.",
        "Enter the two values requested for that calculation.",
        "Select Calculate to see the result.",
      ]}
      title={tool.name}
      toolArea={<PercentageCalculator />}
    />
  );
}
