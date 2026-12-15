import { PdfTool } from "@/components/pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("pdf-merge");

export const metadata = getToolMetadata(tool);

export default function PdfMergePage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Can I change the merge order?",
          answer:
            "Yes. Use the up and down buttons in the selected-file list to set the exact merge order.",
        },
        {
          question: "Are the files uploaded?",
          answer:
            "No. The merge runs locally in your browser.",
        },
        {
          question: "Can it open a password-protected PDF?",
          answer:
            "No. pdf-lib does not support encrypted PDFs. Remove the protection in a trusted PDF app before using this tool.",
        },
      ]}
      howTo={[
        "Select at least two PDF files.",
        "Use the up and down buttons to arrange them, then choose Merge PDFs.",
        "Download the combined document.",
      ]}
      title={tool.name}
      toolArea={<PdfTool mode="merge" />}
    />
  );
}
