import { LegalPage } from "@/components/legal/LegalPage";
import { termsOfUseText } from "@/content/legal/termos-de-uso";
import { termsOfUsePath } from "@/content/pages";
import { parseLegalDocument } from "@/lib/legal-markdown";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Termos de Uso",
  description: "Termos de uso do Giraffe CRM, do portal do cliente, da assinatura eletrônica e dos demais serviços digitais da Giraffe Assessoria.",
  path: termsOfUsePath,
});

const document = parseLegalDocument(termsOfUseText);

export default function TermsOfUsePage() {
  return <LegalPage document={document} />;
}
