import { PasswordGenerator } from "@/components/password-generator";
import { ToolPage } from "@/components/tool-page";
import { getToolBySlug, getToolMetadata } from "@/lib/tools";

const tool = getToolBySlug("password-generator");

export const metadata = getToolMetadata(tool);

export default function PasswordGeneratorPage() {
  return (
    <ToolPage
      category={tool.category}
      description={tool.description}
      faqs={[
        {
          question: "How is the password generated?",
          answer:
            "The generator uses the browser's Web Crypto random number generator with unbiased character selection and shuffling.",
        },
        {
          question: "Is my password saved or sent anywhere?",
          answer:
            "No. It is generated locally and held only in the current page until you leave or generate another password.",
        },
      ]}
      howTo={[
        "Choose a length from 8 to 128 characters.",
        "Select the character types to include.",
        "Generate the password, then reveal or copy it if needed.",
      ]}
      title={tool.name}
      toolArea={<PasswordGenerator />}
    />
  );
}
