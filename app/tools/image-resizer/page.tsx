import { ImageProcessor } from "@/components/image-processor";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("image-resizer");

export const metadata = getToolMetadata(tool);

export default function ImageResizerPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Will the image be stretched?",
          answer:
            "No. The resizer keeps the original aspect ratio and fits the image within the maximum width and height you choose.",
        },
        {
          question: "Can it enlarge a small image?",
          answer:
            "No. It does not upscale images; the requested dimensions act as maximum bounds.",
        },
      ]}
      howTo={[
        "Choose an image and set maximum width and height in pixels.",
        "Choose an output format and quality.",
        "Resize the image, compare file sizes and dimensions, then download.",
      ]}
      title={tool.name}
      toolArea={<ImageProcessor mode="resize" />}
    />
  );
}
