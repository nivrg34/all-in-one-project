import { QrCodeGenerator } from "@/components/qr-code-generator";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("qr-code-generator");

export const metadata = getToolMetadata(tool);

export default function QrCodeGeneratorPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "What can I encode in a QR code?",
          answer:
            "You can encode plain text, links, or other short text content up to 1,400 UTF-8 bytes.",
        },
        {
          question: "Is the content sent to a server?",
          answer:
            "No. The QR code is generated in your browser and the content stays on your device.",
        },
      ]}
      howTo={[
        "Enter the text or link to encode.",
        "Select Generate QR code to preview it.",
        "Download the QR code as a PNG image.",
      ]}
      title={tool.name}
      toolArea={<QrCodeGenerator />}
    />
  );
}
