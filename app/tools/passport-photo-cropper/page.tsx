import { ImageProcessor } from "@/components/image-processor";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("passport-photo-cropper");

export const metadata = getToolMetadata(tool);

export default function PassportPhotoCropperPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Which photo sizes are available?",
          answer:
            "Choose 35 x 45 mm (413 x 531 pixels) or 2 x 2 inches (600 x 600 pixels). Requirements can vary by country, so check the issuing authority's specifications.",
        },
        {
          question: "Does the tool detect or position faces?",
          answer:
            "No. Use the horizontal and vertical controls to move the crop window. The tool does not perform face detection or validate official photo requirements.",
        },
      ]}
      howTo={[
        "Choose a photo and select the required passport-photo dimensions.",
        "Adjust the horizontal and vertical crop position.",
        "Crop the photo, compare file sizes and dimensions, then download.",
      ]}
      title={tool.name}
      toolArea={<ImageProcessor mode="passport" />}
    />
  );
}
