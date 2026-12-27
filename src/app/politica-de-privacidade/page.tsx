import { LegalPage } from "@/components/legal/LegalPage";
import { privacyPolicyText } from "@/content/legal/politica-de-privacidade";
import { privacyPolicy as policy, privacyPolicyComplete, privacyPolicyPath } from "@/content/privacy";
import { parseLegalDocument } from "@/lib/legal-markdown";
import { pageMetadata } from "@/lib/page-metadata";

// Só aparece nas buscas quando o site é público e a política está completa (veja src/content/privacy.ts).
export const metadata = pageMetadata({
  title: "Política de Privacidade",
  description: "Como a Giraffe Assessoria trata dados pessoais no site, no Giraffe CRM, no portal do cliente, na assinatura eletrônica e nas integrações com o Google e a Meta.",
  path: privacyPolicyPath,
  indexable: privacyPolicyComplete,
});

const document = parseLegalDocument(privacyPolicyText);

export default function PrivacyPolicyPage() {
  // A data vem de src/content/privacy.ts, o mesmo arquivo que libera o formulário de diagnóstico em produção.
  // Sem ela (ou sem outro campo obrigatório), a página avisa que é um rascunho e o formulário não aceita envios.
  const updatedAt = policy.updatedAt.trim() || <mark className="policy-pending">a confirmar: data desta versão</mark>;
  const notice = privacyPolicyComplete ? null : <p className="policy-draft" role="note">Rascunho: esta política depende de confirmação da Giraffe antes da publicação.</p>;
  return <LegalPage document={document} updatedAt={updatedAt} notice={notice} />;
}
