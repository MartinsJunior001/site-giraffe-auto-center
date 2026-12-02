# Recuperação de envios do diagnóstico

Acompanhe **Administração → Conexões → Webhook Recebido → Diagnóstico do site — Comercial Giraffe → Histórico**. Cruze o horário da entrega com o log do site e confirme o `leadId` no campo **ID do envio do site** do card, quando houver. O log contém o identificador técnico, a duração e o resultado da operação. O site só confirma o recebimento depois que o webhook responde HTTP 200 com `{"recebido":true}`.

| Histórico | Procedimento |
|---|---|
| **Card criado** | Abra o link e confira o card no Pipe Comercial Giraffe -[CO]. Se recebeu um relato de duplicidade, compare o campo **ID do envio do site** com o identificador do log. |
| **Em andamento** | Aguarde a automação. O CRM retoma algumas falhas transitórias automaticamente com intervalo crescente. Confira novamente antes de tomar qualquer ação. |
| **Só recebido** ou **Não criou o Card** | Anote o horário e o motivo exibido, busque o `leadId` no log do site pelo horário, confira se a automação está ativa e revise fase, mapeamentos e campos obrigatórios. Verifique se já existe um card antes de recuperar o lead. |

## Falha definitiva

1. Corrija a configuração pela aba **Criar Card** quando o detalhe indicar fase inválida, campo obrigatório ausente ou valor recusado. Preserve a configuração e as credenciais da conexão quando o problema estiver no mapeamento.
2. Confirme que a execução terminou e que não há card para aquele `leadId`. A reentrega com o mesmo identificador confirma a entrega registrada e não reinicia uma execução encerrada.
3. Se os dados originais estiverem disponíveis em uma fonte autorizada, crie manualmente um único card na **Caixa de Entrada**, usando os dados originais e preenchendo **ID do envio do site** com o mesmo `leadId`. Registre a recuperação na rotina interna, pois o Histórico continua mostrando o resultado da automação original. A interface do Histórico não exibe o conteúdo do webhook. Acione o responsável pelo CRM quando os dados originais não estiverem disponíveis.
4. Confira o card recuperado e mantenha o registro do incidente com data, identificador técnico e motivo. Evite copiar os dados do contato para logs ou chamados. A retenção padrão do conteúdo da entrega no CRM é de 30 dias.

O reenvio do formulário reutiliza o mesmo identificador, o mesmo horário e os mesmos dados após uma falha com resultado incerto. O formulário permite editar os campos depois de uma recusa que comprove que o envio ainda não saiu do site e que não houve tentativa anterior incerta.
