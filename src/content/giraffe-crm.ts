// Página /giraffe-crm: apresentação do Giraffe CRM e de como ele usa o Google Agenda.
//
// Texto aprovado pela Giraffe em 27/12/2026. Não resuma nem reescreva sem aprovação: esta página é a
// referência pública do aplicativo nas verificações do Google e da Meta. Não inclua números, clientes,
// depoimentos nem telas que não tenham sido fornecidos pela Giraffe.
export const giraffeCrmUrl = "https://crm.giraffeassessoria.com.br";

export const giraffeCrm = {
  title: "Giraffe CRM",
  lead: "O sistema da Giraffe Assessoria para organizar clientes, atendimento e processos em um só lugar.",
  cta: "Entrar no Giraffe CRM",
  features: {
    title: "O que o Giraffe CRM faz",
    items: [
      { name: "Processos e atendimento:", text: "acompanhe cada contato e cada tarefa em quadros por etapa." },
      { name: "Clientes e contratos:", text: "guarde os dados dos clientes, envie contratos e colete assinaturas eletrônicas." },
      { name: "Portal do cliente:", text: "o cliente acompanha os próprios contratos e faturas." },
      { name: "Agenda:", text: "marque reuniões no CRM e, se quiser, sincronize com o Google Agenda." },
      { name: "WhatsApp:", text: "converse com os contatos a partir do CRM, com o número da empresa." },
    ],
  },
  googleCalendar: {
    title: "Como usamos o Google Agenda",
    intro: "A conexão é opcional e só o administrador da empresa pode fazer. Com a autorização dele, o Giraffe CRM:",
    uses: [
      "mostra a lista de agendas da conta, para ele escolher uma;",
      "cria, altera e cancela nessa agenda os compromissos feitos no CRM;",
      "traz de volta mudanças de horário, respostas dos convidados e o link da reunião;",
      "mostra os outros eventos dessa agenda, somente para leitura, para a equipe ver os horários ocupados.",
    ],
    // A frase termina com o link para a Política de Privacidade.
    pledge: "Não vendemos esses dados, não os usamos para publicidade e não treinamos inteligência artificial com eles. O administrador pode desconectar quando quiser. Veja os detalhes na",
    pledgeLink: "Política de Privacidade",
  },
  english: {
    title: "About Giraffe CRM (English)",
    // A frase termina com o link para a Política de Privacidade ("Privacy Policy").
    text: "Giraffe CRM helps companies manage clients, tasks, contracts and conversations. With an administrator's authorization, it syncs meetings created in the CRM with one chosen Google Calendar and shows that calendar's other events as read-only items. See our",
    link: "Privacy Policy",
  },
  contact: {
    title: "Contato",
    company: "Giraffe Marketing LTDA (Giraffe Assessoria), CNPJ 40.160.836/0001-78",
    email: "contato@giraffeassessoria.com.br",
  },
} as const;
