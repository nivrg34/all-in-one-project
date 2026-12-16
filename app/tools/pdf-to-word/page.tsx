import { PdfToWordTool } from "@/components/pdf-to-word-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("pdf-to-word");

export const metadata = getToolMetadata(tool);

export default function PdfToWordPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Can I make the Word text editable?",
          answer:
            "Yes. Editable text mode extracts selectable PDF text into a DOCX, but it does not reliably preserve the original layout or images. Scanned pages require OCR, which is not included.",
        },
        {
          question: "How does the visual layout mode work?",
          answer:
            "It renders each PDF page as an image inside the Word document. This preserves the page appearance, but the page text cannot be edited as text.",
        },
        {
          question: "Are files uploaded?",
          answer:
            "No. The PDF is read and the Word file is generated locally in your browser.",
        },
      ]}
      howTo={[
        "Choose a PDF file smaller than 50 MB.",
        "Select editable text or page images, depending on whether editability or appearance matters more.",
        "Convert the PDF and download the generated DOCX file.",
      ]}
      title={tool.name}
      toolArea={<PdfToWordTool />}
    />
  );
}
