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

Veja os [campos e regras de envio do formulário](docs/QUALIFICACAO-LOCAL.md). A [proposta de armazenamento dos cadastros por R$ 0 adicionais](docs/PERSISTENCIA-LEADS.md) está em avaliação. Hoje, interromper o webhook pode impedir a conclusão do cadastro.

Se houver uma camada `window.dataLayer` configurada, o formulário publica eventos de etapa, sucesso e erro sem dados pessoais. Nenhuma ferramenta de analytics é carregada por padrão.

## Verificação

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

O lint usa a configuração oficial do Next.js (`eslint.config.mjs`). Rode `node tests/leads-route.e2e.mjs` para testar o envio contra um CRM simulado localmente e `node --test tests/legal-pages.test.mjs` para conferir os textos legais e a trava do formulário. Veja [implementação](docs/IMPLEMENTATION.md), [conteúdo pendente](docs/CONTENT.md), [auditoria visual](docs/DESIGN.md) e [plano de movimento](docs/MOTION.md).

## Publicação

O Dockerfile produz um servidor standalone na porta 3000. O aplicativo de produção no Coolify se chama site-giraffe-assessoria.

- Build: `Dockerfile` do repositório, branch `main`, porta 3000.
- Domínios: `https://giraffeassessoria.com.br` (principal) e `https://www.giraffeassessoria.com.br`, redirecionando para o principal, com SSL automático.
- Variáveis de build (públicas, entram no código enviado ao navegador): `NEXT_PUBLIC_SITE_URL=https://giraffeassessoria.com.br` e `NEXT_PUBLIC_INDEXABLE=true`.
- Variáveis de execução (secretas, só no servidor; não marque como variável de build): `GIRAFFE_CRM_WEBHOOK_URL` e `GIRAFFE_CRM_WEBHOOK_TOKEN`.

Veja o [procedimento de recuperação de entregas](docs/OPERACAO-LEADS.md). ## Giraffe CRM e páginas legais

| Página | Endereço | Onde fica o texto |
| --- | --- | --- |
| Giraffe CRM | `/giraffe-crm` | `src/content/giraffe-crm.ts` |
| Política de Privacidade | `/politica-de-privacidade` | `src/content/legal/politica-de-privacidade.ts` |
| Termos de Uso | `/termos-de-uso` | `src/content/legal/termos-de-uso.ts` |
| Exclusão de dados | `/exclusao-de-dados` | `src/content/legal/exclusao-de-dados.ts` |

Os textos foram aprovados pela Giraffe em 27/12/2026: não resuma nem reescreva sem nova aprovação. As três páginas legais são escritas em Markdown simples e desenhadas por `src/components/legal/`. As quatro aparecem no rodapé e no mapa do site, não pedem login e têm título e endereço canônico próprios.

`src/content/privacy.ts` é a trava do formulário de diagnóstico. Enquanto houver campo obrigatório vazio nele, a política avisa que é um rascunho e o formulário não aceita envios em produção. Ao mudar a política, atualize a data e os dados da empresa nos dois arquivos: `tests/legal-pages.test.mjs` reprova se eles disserem coisas diferentes. Antes de publicar, confira as duas variáveis de execução. Depois do deploy, valide o recebimento no CRM com dados fictícios.
