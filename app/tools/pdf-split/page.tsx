import { PdfTool } from "@/components/pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("pdf-split");

export const metadata = getToolMetadata(tool);

export default function PdfSplitPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "How are pages split?",
          answer:
            "Choose how many consecutive pages should go into each output file. For example, 1 creates one PDF per page and 5 creates groups of up to five pages.",
        },
        {
          question: "Are the files uploaded?",
          answer:
            "No. The PDF is read and split locally in your browser.",
        },
      ]}
      howTo={[
        "Choose a PDF and set the number of pages per output file.",
        "Select Split PDF to create page groups.",
        "Download any or all of the generated PDFs.",
      ]}
      title={tool.name}
      toolArea={<PdfTool mode="split" />}
    />
  );
}
