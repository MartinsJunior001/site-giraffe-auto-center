import { privacyPolicyPath } from "@/content/privacy";

// Páginas institucionais do site. O rodapé mostra as quatro; o mapa do site também as lista.
export const termsOfUsePath = "/termos-de-uso";
export const dataDeletionPath = "/exclusao-de-dados";
export const giraffeCrmPath = "/giraffe-crm";

export const institutionalPages = [
  { label: "Giraffe CRM", href: giraffeCrmPath },
  { label: "Política de Privacidade", href: privacyPolicyPath },
  { label: "Termos de Uso", href: termsOfUsePath },
  { label: "Exclusão de dados", href: dataDeletionPath },
] as const;
