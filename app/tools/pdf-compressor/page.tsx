import { PdfTool } from "@/components/pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("pdf-compressor");

export const metadata = getToolMetadata(tool);

export default function PdfCompressorPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Will this always make my PDF smaller?",
          answer:
            "No. pdf-lib can re-save PDF structure using object streams, but it does not re-encode embedded images or lower their resolution. Already-optimized PDFs may stay the same size or become larger.",
        },
        {
          question: "Can it compress a scanned PDF?",
          answer:
            "It cannot recompress scanned page images or run OCR. Large PDFs can also use significant browser memory. Use a PDF optimizer that can re-encode images if image size is the main source of file weight.",
        },
        {
          question: "What happens to digital signatures?",
          answer:
            "Rewriting a signed PDF can invalidate its signatures. Keep the original and verify important documents after processing.",
        },
        {
          question: "Are my files uploaded?",
          answer:
            "No. Reading and re-saving happen locally in your browser.",
        },
      ]}
      howTo={[
        "Choose a PDF file.",
        "Select Re-save PDF and wait for the local operation to finish.",
        "Compare the file sizes and download the result if it meets your needs.",
      ]}
      title={tool.name}
      toolArea={<PdfTool mode="compress" />}
    />
  );
}
