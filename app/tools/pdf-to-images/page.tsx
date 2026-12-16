import { PdfToImagesTool } from "@/components/pdf-to-images-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("pdf-to-images");

export const metadata = getToolMetadata(tool);

export default function PdfToImagesPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Which image format does it create?",
          answer:
            "Each PDF page is rendered as a PNG image. The output is limited to 100 pages and 2,048 pixels per side.",
        },
        {
          question: "Are scanned PDFs supported?",
          answer:
            "Yes. This tool renders each page as an image, including pages that contain scans.",
        },
        {
          question: "Are my files uploaded?",
          answer:
            "No. The PDF is rendered locally in your browser.",
        },
      ]}
      howTo={[
        "Choose a PDF file smaller than 50 MB with no more than 100 pages.",
        "Select Convert to PNG to render its pages.",
        "Download each page image.",
      ]}
      title={tool.name}
      toolArea={<PdfToImagesTool />}
    />
  );
}
