// Opções do formulário de diagnóstico. O servidor valida as respostas contra estas mesmas listas.
// value é o que vai para o webhook; label é o texto exibido no formulário.
export const legacyRoleOptions = [
  { value: "Proprietário", label: "Sou proprietário(a)" },
  { value: "Sócio", label: "Sou sócio(a)" },
  { value: "Gerente", label: "Sou gerente" },
  { value: "Responsável comercial", label: "Sou responsável pelo comercial" },
  { value: "Outro", label: "Outro" },
] as const;

export const roleOptions = [
  ...legacyRoleOptions.slice(0, -1),
  { value: "Responsável pelo marketing", label: "Sou responsável pelo marketing" },
  legacyRoleOptions[legacyRoleOptions.length - 1],
] as const;

export const legacyRevenueOptions = [
  { value: "ate-20k", label: "Até R$ 20 mil/mês" },
  { value: "20k-40k", label: "R$ 20 mil a R$ 40 mil/mês" },
  { value: "40k-60k", label: "R$ 40 mil a R$ 60 mil/mês" },
  { value: "60k-100k", label: "R$ 60 mil a R$ 100 mil/mês" },
  { value: "100k-150k", label: "R$ 100 mil a R$ 150 mil/mês" },
  { value: "150k-200k", label: "R$ 150 mil a R$ 200 mil/mês" },
  { value: "acima-200k", label: "Acima de R$ 200 mil/mês" },
  { value: "nao-informado", label: "Prefiro não informar" },
] as const;

export const revenueOptions = [
  { value: "ate-20k", label: "Até R$ 20 mil" },
  { value: "20k-50k", label: "Acima de R$ 20 mil até R$ 50 mil" },
  { value: "50k-100k", label: "Acima de R$ 50 mil até R$ 100 mil" },
  { value: "100k-200k", label: "Acima de R$ 100 mil até R$ 200 mil" },
  { value: "200k-500k", label: "Acima de R$ 200 mil até R$ 500 mil" },
  { value: "acima-500k", label: "Acima de R$ 500 mil" },
  { value: "nao-informado", label: "Prefiro informar durante a conversa" },
] as const;

export const challengeOptions = [
  "Atrair mais clientes para a loja",
  "Aumentar o faturamento",
  "Melhorar os resultados dos anúncios",
  "Melhorar o atendimento e as vendas",
  "Recuperar clientes e orçamentos perdidos",
  "Estruturar meu marketing do zero",
].map(label => ({ value: label, label }));

export const belowMinimumInvestment = "Menos de R$ 1.500";
export const investmentOptions = [
  belowMinimumInvestment,
  "De R$ 1.500 a menos de R$ 2.500",
  "De R$ 2.500 a menos de R$ 4.000",
  "De R$ 4.000 a menos de R$ 6.000",
  "De R$ 6.000 a menos de R$ 10.000",
  "R$ 10.000 ou mais",
  "Preciso de orientação para definir o investimento",
].map(label => ({ value: label, label }));

export const states = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

export const thankYouPath = "/obrigado";
export const giraffeWebsite = "https://giraffeassessoria.com.br";

// Página de obrigado ---------------------------------------------------------
// WhatsApp da Giraffe: só dígitos, com 55 + DDD + número (ex.: "5511999999999").
// Enquanto estiver vazio, o botão e o redirecionamento do fim do vídeo levam ao site da Giraffe.
export const whatsappNumber = "5516996227258";
export const whatsappMessage = "Olá! Acabei de preencher o diagnóstico no site da Giraffe e quero falar com um especialista.";

// Vídeo de boas-vindas (opcional): arquivo em public/ (ex.: "/videos/boas-vindas.mp4"), capa opcional
// e vertical: true para vídeos em pé (9:16). Com src vazio (situação atual), a página de obrigado mostra
// só a confirmação e o botão do WhatsApp, sem vídeo e sem redirecionamento automático.
export const thankYouVideo: { src: string; poster?: string; vertical?: boolean } = {
  src: "",
};

export const whatsappSiteMessage = "Olá! Vim pelo site da Giraffe e quero saber mais sobre a assessoria.";

export function whatsappUrl(message = whatsappSiteMessage) {
  return whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}` : null;
}

export function thankYouCta() {
  return whatsappNumber
    ? { href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`, label: "Falar com a Giraffe no WhatsApp", destination: "o WhatsApp da Giraffe" }
    : { href: giraffeWebsite, label: "Conhecer a Giraffe", destination: "o site da Giraffe" };
}
