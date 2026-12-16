import { OfficeToPdfTool } from "@/components/office-to-pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("word-to-pdf");

export const metadata = getToolMetadata(tool);

export default function WordToPdfPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Will the PDF text be selectable?",
          answer:
            "The PDF preserves each rendered Word page as an image, so its text is not selectable or searchable.",
        },
        {
          question: "Will the layout match Microsoft Word exactly?",
          answer:
            "The browser renderer preserves common page layout, text, and images, but fonts and advanced Word formatting may differ.",
        },
        {
          question: "Are my files uploaded?",
          answer:
            "No. The DOCX file is rendered and converted locally in your browser.",
        },
      ]}
      howTo={[
        "Choose a modern Word .docx file smaller than 50 MB.",
        "Select Convert Word to PDF and wait for each page to render.",
        "Download the generated PDF.",
      ]}
      title={tool.name}
      toolArea={<OfficeToPdfTool mode="word" />}
    />
  );
}
