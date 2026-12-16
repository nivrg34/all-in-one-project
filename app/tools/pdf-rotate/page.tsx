import { PdfTool } from "@/components/pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("pdf-rotate");

export const metadata = getToolMetadata(tool);

export default function PdfRotatePage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Can I rotate only one page?",
          answer:
            "This version rotates every page by the same amount. It keeps the original page order.",
        },
        {
          question: "Are my files uploaded?",
          answer:
            "No. Rotation runs locally in your browser. Rewriting a signed PDF can invalidate its digital signatures.",
        },
      ]}
      howTo={[
        "Choose a PDF file.",
        "Select a rotation direction and choose Rotate PDF.",
        "Download the rotated document.",
      ]}
      title={tool.name}
      toolArea={<PdfTool mode="rotate" />}
    />
  );
}
