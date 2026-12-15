import { ToolPage } from "@/components/tool-page";
import { UnitConverter } from "@/components/unit-converter";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("unit-converter");

export const metadata = getToolMetadata(tool);

export default function UnitConverterPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Which types of units can I convert?",
          answer:
            "The converter includes common length, mass, volume, and temperature units.",
        },
        {
          question: "Are temperature conversions supported?",
          answer:
            "Yes. Convert between Celsius, Fahrenheit, and Kelvin. Temperature scales use their proper offsets as well as scale factors.",
        },
      ]}
      howTo={[
        "Choose a measurement category.",
        "Enter a value and choose the source and destination units.",
        "Select Convert to see the converted value.",
      ]}
      title={tool.name}
      toolArea={<UnitConverter />}
    />
  );
}
