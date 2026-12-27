import { LegalPage } from "@/components/legal/LegalPage";
import { dataDeletionText } from "@/content/legal/exclusao-de-dados";
import { dataDeletionPath } from "@/content/pages";
import { parseLegalDocument } from "@/lib/legal-markdown";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Exclusão de dados",
  description: "Como pedir a exclusão dos seus dados pessoais do Giraffe CRM e desconectar o Google Agenda e a Meta (WhatsApp e Facebook).",
  path: dataDeletionPath,
});

const document = parseLegalDocument(dataDeletionText);

export default function DataDeletionPage() {
  return <LegalPage document={document} />;
}
