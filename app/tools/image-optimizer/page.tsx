import { ImageProcessor } from "@/components/image-processor";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("image-optimizer");

export const metadata = getToolMetadata(tool);

export default function ImageCompressorPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Will compression always make my image smaller?",
          answer:
            "Not necessarily. The result depends on the source format, output format, and quality setting. Compare the before and after sizes before downloading.",
        },
        {
          question: "Are images uploaded?",
          answer:
            "No. The image is processed locally in a Web Worker and is never sent to a server.",
        },
      ]}
      howTo={[
        "Choose a browser-supported image.",
        "Select JPEG or WebP and adjust the quality.",
        "Compare the before and after sizes, then download the result.",
      ]}
      title={tool.name}
      toolArea={<ImageProcessor mode="compress" />}
    />
  );
}
