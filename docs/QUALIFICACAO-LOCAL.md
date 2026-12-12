# Payload do diagnóstico Giraffe

O formulário de cinco etapas entrega um objeto JSON com 20 chaves no corpo de um POST. As primeiras 16 chaves do exemplo pertencem ao contrato anterior. As últimas quatro ampliam o contrato para qualificação. A ordem das chaves é indiferente.

[Baixar exemplo JSON](./diagnostico-exemplo.json)

## Exemplo de entrega com dados fictícios

```json
{
  "name": "Ana Exemplo",
  "email": "ana@example.invalid",
  "phone": "+5511999990000",
  "company": "Oficina Exemplo",
  "roleLabel": "Sou gerente",
  "revenueLabel": "Até R$ 20 mil",
  "landingPage": "http://127.0.0.1:3188/?utm_source=teste&utm_medium=local&utm_campaign=diagnostico&utm_content=modal&utm_term=oficina",
  "utmSource": "teste",
  "utmMedium": "local",
  "utmCampaign": "diagnostico",
  "utmContent": "modal",
  "utmTerm": "oficina",
  "leadId": "f63e0846-1b64-48ad-96bf-79979743b943",
  "consent": true,
  "submittedAt": "2026-12-12T14:30:00.000Z",
  "source": "Site Giraffe Assessoria — Diagnóstico",
  "challenge": "Aumentar o faturamento",
  "investment": "Menos de R$ 1.500",
  "city": "São Paulo",
  "uf": "SP"
}
```

## Dicionário dos campos

Todos os campos do exemplo são strings JSON, exceto `consent`, que é booleano. O formulário de cinco etapas envia todas as chaves. As UTMs ausentes chegam como string vazia.

| Chave | Conteúdo |
|---|---|
| name | Nome completo, até 100 caracteres |
| email | Endereço de e-mail, até 160 caracteres |
| phone | Prefixo +55 seguido de DDD e número, com 10 ou 11 dígitos nacionais |
| company | Nome da empresa, até 120 caracteres |
| roleLabel | Texto da função escolhida |
| revenueLabel | Texto da faixa de faturamento escolhida |
| landingPage | URL da página do formulário, incluindo parâmetros da visita, até 2.000 caracteres |
| utmSource | Valor de utm_source |
| utmMedium | Valor de utm_medium |
| utmCampaign | Valor de utm_campaign |
| utmContent | Valor de utm_content |
| utmTerm | Valor de utm_term |
| leadId | UUID da tentativa, reutilizado em reenvios com resultado incerto |
| consent | Booleano true em todo envio aceito |
| submittedAt | Data e hora UTC em ISO 8601, com milissegundos e sufixo Z |
| source | Valor fixo `Site Giraffe Assessoria — Diagnóstico` |
| challenge | Texto do maior desafio |
| investment | Texto da faixa de investimento ou da opção de orientação |
| city | Cidade informada, até 100 caracteres |
| uf | Sigla brasileira em maiúsculas |

Cada UTM tem até 200 caracteres. O site remove espaços nas extremidades de nome, e-mail, empresa e cidade.

## Valores de seleção

### roleLabel

- Sou proprietário(a)
- Sou sócio(a)
- Sou gerente
- Sou responsável pelo comercial
- Sou responsável pelo marketing
- Outro

### revenueLabel

- Até R$ 20 mil
- Acima de R$ 20 mil até R$ 50 mil
- Acima de R$ 50 mil até R$ 100 mil
- Acima de R$ 100 mil até R$ 200 mil
- Acima de R$ 200 mil até R$ 500 mil
- Acima de R$ 500 mil
- Prefiro informar durante a conversa

### challenge

- Atrair mais clientes para a loja
- Aumentar o faturamento
- Melhorar os resultados dos anúncios
- Melhorar o atendimento e as vendas
- Recuperar clientes e orçamentos perdidos
- Estruturar meu marketing do zero

### investment

- Menos de R$ 1.500
- De R$ 1.500 a menos de R$ 2.500
- De R$ 2.500 a menos de R$ 4.000
- De R$ 4.000 a menos de R$ 6.000
- De R$ 6.000 a menos de R$ 10.000
- R$ 10.000 ou mais
- Preciso de orientação para definir o investimento

### uf

AC, AL, AP, AM, BA, CE, DF, ES, GO, MA, MT, MS, MG, PA, PB, PR, PE, PI, RJ, RN, RS, RO, RR, SC, SP, SE, TO.

## Entrega, confirmação e compatibilidade

As regras abaixo descrevem o envio atual. A [proposta de armazenamento no servidor do site](./PERSISTENCIA-LEADS.md) ainda não altera a confirmação do formulário.

O navegador envia à rota do site `/api/leads`. O servidor valida os dados e encaminha o JSON ao webhook configurado, com `Content-Type: application/json` e autenticação Bearer. O token permanece no servidor. O sucesso exige HTTP 200 e corpo JSON com `{"recebido":true}`. Após confirmação, o navegador registra o evento de sucesso e abre `/obrigado`. Em falha de resultado incerto, preserva respostas, identificador e horário para a nova tentativa.

Envios históricos de 16 chaves continuam aceitos com os rótulos originais de faturamento. No painel de integrações, use as chaves do JSON e seus valores textuais para configurar o mapeamento futuro. O processamento de reentregas deve considerar `leadId` como chave de deduplicação.

## Configuração do webhook e tratamento de erros

O site usa o endereço HTTPS definido em `GIRAFFE_CRM_WEBHOOK_URL` e envia o cabeçalho `Authorization: Bearer <token>`. O valor de `GIRAFFE_CRM_WEBHOOK_TOKEN` fica na configuração privada do servidor. O JSON de exemplo pode ser usado para definir os campos no painel de integrações.

| Resposta do site ao navegador | Significado e comportamento |
|---|---|
| 200 | O receptor confirmou a entrega. O formulário registra a conversão e redireciona. |
| 400 ou 413 | O site recusou o conteúdo antes do encaminhamento, por validação, proteção antispam ou limite de tamanho. |
| 503 | O canal está indisponível antes do envio, por configuração ou pela verificação da política de privacidade. |
| 409 | Já existe uma requisição em andamento com o mesmo identificador nesta instância do site. |
| 502 | O webhook falhou ou o site não obteve confirmação válida. Inclui falha de rede, tempo limite de 10 segundos, redirecionamento, status diferente de 200 ou JSON sem o booleano recebido igual a true. |

O botão fica bloqueado durante o envio. Após uma resposta incerta, a nova tentativa na mesma sessão do formulário reutiliza o payload completo. O receptor deve tratar uma repetição de `leadId` como a mesma entrega, inclusive se já tiver gravado o primeiro envio antes de um timeout. Uma recusa marcada com `notSent: true` permite corrigir os dados quando não houve uma tentativa anterior de resultado incerto.

## Correspondência com o card comercial

O site envia 20 chaves. O painel comercial mapeia 19 delas para os campos do card. A vigésima, `consent`, é um booleano que a rota exige como `true` e inclui no webhook. A configuração homologada não atribui essa chave a um campo do card.

| Chave no webhook | Campo no card |
|---|---|
| `name` | Nome |
| `email` | E-mail |
| `phone` | WhatsApp |
| `company` | Nome da oficina |
| `roleLabel` | Função |
| `revenueLabel` | Faturamento |
| `landingPage` | Página de origem |
| `source` | Origem do lead |
| `utmSource` | UTM Source |
| `utmMedium` | UTM Medium |
| `utmCampaign` | UTM Campaign |
| `utmContent` | UTM Content |
| `utmTerm` | UTM Term |
| `leadId` | ID do envio do site |
| `submittedAt` | Data do envio (UTC) |
| `challenge` | Principal desafio |
| `investment` | Investimento mensal disponível |
| `city` | Cidade |
| `uf` | UF |
| `consent` | Sem mapeamento no card |
