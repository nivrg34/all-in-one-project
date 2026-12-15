import { EmiCalculator } from "@/components/emi-calculator";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("emi-calculator");

export const metadata = getToolMetadata(tool);

export default function EmiCalculatorPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "What does EMI mean?",
          answer:
            "EMI is an equated monthly installment: a fixed monthly payment estimated from the principal, annual interest rate, and loan term.",
        },
        {
          question: "Does this estimate include fees or changing rates?",
          answer:
            "No. It assumes a fixed annual rate and regular monthly payments. Fees, taxes, and rate changes are not included.",
        },
      ]}
      howTo={[
        "Enter the loan amount and annual interest rate.",
        "Enter the loan tenure in whole years.",
        "Select Calculate EMI to see monthly payment, total repayment, and estimated interest.",
      ]}
      title={tool.name}
      toolArea={<EmiCalculator />}
    />
  );
}
