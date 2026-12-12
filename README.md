# Página de vendas Giraffe

Landing page em Next.js 16, React 19, TypeScript e Tailwind CSS 4 para a Giraffe Assessoria. O código principal está na branch `main`.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra http://localhost:3000. No Windows PowerShell, use `Copy-Item .env.example .env.local`. A página pode ser visualizada sem variáveis configuradas. Nesse caso, o formulário de diagnóstico de cinco etapas informará que o envio está indisponível. Com envio bem-sucedido, a pessoa é levada a `/obrigado`.

## Configuração

- `NEXT_PUBLIC_SITE_URL`: domínio público confirmado, sem barra final.
- `NEXT_PUBLIC_INDEXABLE`: mantenha `false` até aprovação para publicação.
- `GIRAFFE_CRM_WEBHOOK_URL` e `GIRAFFE_CRM_WEBHOOK_TOKEN`: endpoint HTTPS do Webhook Recebido do Giraffe CRM e seu token Bearer. Ambos ficam no servidor, em execução.

O site ainda não mantém uma cópia dos cadastros no servidor. Sem webhook ou com a política de privacidade incompleta, `/api/leads` responde 503. Não coloque tokens em variáveis `NEXT_PUBLIC_*`. O formulário preserva UTMs e URL de origem no payload.

Veja os [campos e regras de envio do formulário](docs/QUALIFICACAO-LOCAL.md). A [proposta de armazenamento](docs/PERSISTENCIA-LEADS.md) ficou fora da entrega aprovada. O [relatório de produção do PR #10](docs/VALIDACAO-PRODUCAO-PR10.md) registra a validação final. Hoje, interromper o webhook pode impedir a conclusão do cadastro.

Se houver uma camada `window.dataLayer` configurada, o formulário publica eventos de etapa, sucesso e erro sem dados pessoais. Nenhuma ferramenta de analytics é carregada por padrão.

## Verificação

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

O lint usa a configuração oficial do Next.js (`eslint.config.mjs`). Rode `node tests/leads-route.e2e.mjs` para testar o envio contra um CRM simulado localmente. Veja [implementação](docs/IMPLEMENTATION.md), [conteúdo pendente](docs/CONTENT.md), [auditoria visual](docs/DESIGN.md) e [plano de movimento](docs/MOTION.md).

## Publicação

O Dockerfile produz um servidor standalone na porta 3000. O aplicativo de produção no Coolify se chama site-giraffe-assessoria.

- Build: `Dockerfile` do repositório, branch `main`, porta 3000.
- Domínios: `https://giraffeassessoria.com.br` (principal) e `https://www.giraffeassessoria.com.br`, redirecionando para o principal, com SSL automático.
- Variáveis de build (públicas, entram no código enviado ao navegador): `NEXT_PUBLIC_SITE_URL=https://giraffeassessoria.com.br` e `NEXT_PUBLIC_INDEXABLE=true`.
- Variáveis de execução (secretas, só no servidor; não marque como variável de build): `GIRAFFE_CRM_WEBHOOK_URL` e `GIRAFFE_CRM_WEBHOOK_TOKEN`.

Veja o [procedimento de recuperação de entregas](docs/OPERACAO-LEADS.md). A política de privacidade fica em `/politica-de-privacidade` e é preenchida em `src/content/privacy.ts`. Enquanto houver campo obrigatório vazio, a página mostra os trechos "a confirmar" e o formulário não aceita envios em produção. Antes de publicar, confira as duas variáveis de execução. Depois do deploy, valide o recebimento no CRM com dados fictícios.
