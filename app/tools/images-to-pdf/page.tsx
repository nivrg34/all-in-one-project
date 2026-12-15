import { PdfTool } from "@/components/pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("images-to-pdf");

export const metadata = getToolMetadata(tool);

export default function ImagesToPdfPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Which image formats are supported?",
          answer:
            "This tool accepts JPEG and PNG images. Other formats, including WebP, are not supported.",
        },
        {
          question: "How are images placed on each page?",
          answer:
            "Each image gets its own A4 page in portrait or landscape orientation. It is scaled to fit without cropping or stretching.",
        },
      ]}
      howTo={[
        "Select one or more JPEG or PNG images in the order you want.",
        "Select Create PDF to place each image on an A4 page.",
        "Download the resulting PDF.",
      ]}
      title={tool.name}
      toolArea={<PdfTool mode="images" />}
    />
  );
}
