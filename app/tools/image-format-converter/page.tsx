import { ImageProcessor } from "@/components/image-processor";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("image-format-converter");

export const metadata = getToolMetadata(tool);

export default function ImageFormatConverterPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Which formats can I create?",
          answer:
            "Create JPEG, PNG, or WebP files. The formats available for decoding as input depend on your browser.",
        },
        {
          question: "What happens to transparency when converting to JPEG?",
          answer:
            "JPEG does not support transparency, so transparent areas are filled with white.",
        },
      ]}
      howTo={[
        "Choose an image your browser can display.",
        "Select JPEG, PNG, or WebP as the output format.",
        "Convert the image, compare file sizes, and download the result.",
      ]}
      title={tool.name}
      toolArea={<ImageProcessor mode="convert" />}
    />
  );
}
