import { OfficeToPdfTool } from "@/components/office-to-pdf-tool";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("excel-to-pdf");

export const metadata = getToolMetadata(tool);

export default function ExcelToPdfPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "Which Excel files are supported?",
          answer:
            "The converter accepts modern .xlsx workbooks. Older .xls files and macro-enabled workbooks are not supported.",
        },
        {
          question: "Does the PDF preserve formulas and formatting?",
          answer:
            "The PDF contains worksheet cell values in printable tables. It does not preserve original formatting, charts, or recalculate formulas.",
        },
        {
          question: "Are my files uploaded?",
          answer:
            "No. The workbook is read and converted locally in your browser.",
        },
      ]}
      howTo={[
        "Choose a modern Excel .xlsx workbook smaller than 50 MB.",
        "Select Convert Excel to PDF to export worksheet cell values.",
        "Download the generated PDF.",
      ]}
      title={tool.name}
      toolArea={<OfficeToPdfTool mode="excel" />}
    />
  );
}
