# Cadastros do site com o CRM indisponível

**Proposta para avaliação em localhost. Custo adicional máximo de R$ 0.** O armazenamento próprio e os reenvios automáticos ainda não foram implementados. Este documento não autoriza contratação, alteração da integração ativa, merge ou publicação.

## O que funciona hoje

O site envia o [cadastro validado](./QUALIFICACAO-LOCAL.md) ao webhook do Giraffe CRM. O servidor do site não guarda uma cópia persistente. O visitante recebe a confirmação após o webhook responder HTTP 200 com `{"recebido":true}`. A criação do card tem uma etapa própria de verificação no [histórico do CRM](./OPERACAO-LEADS.md).

**Mantenha a conexão atual ativa.** Desligá-la hoje pode impedir o envio ou deixar um cadastro sem card.

## Como avaliar o custo zero

A proposta é gravar o cadastro no servidor do site e entregá-lo ao CRM em seguida, mesmo que seja preciso aguardar a volta da conexão. Usar exclusivamente recursos já disponíveis. Não contratar serviços, aumentar o plano, cadastrar cartão ou ativar testes com renovação automática. Rejeitar opções com cobrança adicional por uso. A capacidade da hospedagem atual ainda precisa ser verificada.

| Cenário a verificar | Opção a avaliar |
|---|---|
| A infraestrutura já comporta PostgreSQL próprio do site, com disco e rotinas de cópia disponíveis | Usar banco e credenciais exclusivos do site. Manter a fila de entregas em uma tabela do próprio banco. |
| O site roda em um único servidor, com volume local persistente e poucas gravações simultâneas | Testar SQLite no volume, fora do sistema de arquivos descartável do contêiner. Validar concorrência entre o formulário e o processo de entrega. |
| Falta capacidade ou há custo extra, inclusive para cópias, armazenamento, tráfego ou execução periódica | Manter o fluxo atual. Registrar o impedimento e interromper a implantação. |

Antes de escolher, registrar o número de instâncias, CPU e memória disponíveis, espaço livre, crescimento estimado dos dados, custo das cópias e como restaurá-las. Verificar se a infraestrutura permite executar a rotina de entrega e detectar falhas sem serviço pago. A aprovação em localhost não comprova essas condições em produção.

## Fluxo proposto

1. Validar o formulário na rota `/api/leads` com as proteções atuais. Preservar os 20 campos, inclusive origem, UTMs, data e `leadId`. Manter a compatibilidade com os envios antigos de 16 campos.
2. Gravar o cadastro e a entrega pendente em uma única transação. Usar `leadId` único. Para o mesmo identificador e conteúdo, devolver a confirmação anterior. Para conteúdo diferente, preservar o original e devolver conflito.
3. Confirmar ao visitante somente após a gravação persistente. Se a gravação falhar, preservar as respostas para nova tentativa, sem conversão ou redirecionamento. Se funcionar, registrar `lead_submit_success` uma vez e abrir `/obrigado`. Documentar essa mudança de significado da conversão antes de ativá-la.
4. Processar a fila em lotes limitados, evitando que duas execuções enviem o mesmo item ao mesmo tempo. Reutilizar o webhook configurado pelo painel de integrações. Manter as credenciais no servidor. A entrega em segundo plano não dispara conversões.

### Tratamento das entregas

| Situação | Ação esperada |
|---|---|
| Pausa manual | Continuar salvando. Suspender os envios até a reativação explícita. Retomar apenas as pendências. |
| Timeout, falha de rede, HTTP 429 ou 5xx | Tentar novamente com intervalos crescentes, respeitar `Retry-After` e manter o mesmo conteúdo e `leadId`. Após o limite de tentativas, sinalizar para revisão. |
| Credenciais ausentes ou recusadas | Pausar a entrega e avisar a operação. Preservar a fila. |
| Conteúdo recusado em definitivo | Separar o item para revisão e continuar os demais. |
| HTTP 200 com `{"recebido":true}` | Marcar **recebido pelo webhook** e encerrar os reenvios. A criação do card fica sem confirmação até haver evidência específica no painel. |

Se a automação já terminou com falha, seguir o [procedimento de recuperação](./OPERACAO-LEADS.md). Repetir a mesma entrega pode apenas confirmar o recebimento anterior. A unicidade no site protege o cadastro local. Para evitar cards duplicados, o CRM também precisa deduplicar por `leadId`. Conferir o campo **ID do envio do site** no painel.

## Dados e acesso

- Restringir o acesso aos cadastros e proteger as cópias. Registrar no histórico técnico apenas identificador, horários, tentativas, resultado, código HTTP e próxima tentativa. Manter contatos, conteúdo do formulário e tokens fora dos logs.
- Revisar a política de privacidade e definir os prazos do cadastro, histórico e cópias antes de usar dados reais. Ao excluir um cadastro, cancelar as entregas pendentes. Reaplicar exclusões antes de retomar a fila após uma restauração.
- Fazer toda configuração do CRM pelo painel de integrações. Ficam fora do escopo o acesso direto ao código ou banco do CRM, a integração com Google Planilhas e mudanças no layout do formulário.

## Critérios de aceite em localhost

Usar dados fictícios e um receptor local isolado. Manter o CRM de produção e as conversões publicitárias reais fora dos testes.

- [ ] Desligar o receptor, cadastrar um contato e recriar o contêiner do site. Conferir se o cadastro e a pendência sobreviveram. Ligar o receptor e verificar uma entrega efetiva, com os 20 campos e o mesmo `leadId`.
- [ ] Testar pausa manual e retomada, erro de gravação, cliques simultâneos, resposta perdida após recebimento, reinício durante a entrega e conflito de conteúdo para o mesmo identificador.
- [ ] Conferir um único evento de sucesso por cadastro, a preservação dos dados em erro e o funcionamento dos envios antigos.
- [ ] Restaurar uma cópia e comprovar que contatos excluídos ou entregas já confirmadas não voltam à fila.
- [ ] Registrar os resultados, a capacidade disponível e qualquer pendência de custo. Antes da publicação, validar pelo painel em ambiente de teste se o CRM cria um único card na Caixa de Entrada com os campos esperados.

A entrega desta etapa é a documentação da proposta. A escolha do banco, a implementação e a homologação continuam pendentes.
