# Validação em produção do formulário de qualificação

Entrega aprovada em 12/12/2026. A revisão publicada do site correspondeu ao merge do [PR #10](https://github.com/MartinsJunior001/site-giraffe-auto-center/pull/10), commit `f03aa12`.

| Verificação | Resultado observado |
|---|---|
| Fluxo do visitante | As cinco etapas funcionaram em desktop (1440 × 900) e mobile emulado (390 × 844). O navegador fez um único POST, recebeu HTTP 200 e abriu `/obrigado`. |
| WhatsApp | O botão da página de agradecimento apontou para o WhatsApp comercial da Giraffe. |
| Entrega e criação do card | O histórico da conexão comercial registrou uma entrega adicional com o resultado **Card criado**. O card abriu na **Caixa de Entrada** do pipe **Comercial Giraffe -[CO]**. |
| Correspondência | O identificador do envio no navegador coincidiu com o valor do campo **ID do envio do site** no card. |
| Conteúdo | Os 19 campos mapeados foram conferidos no card, incluindo as cinco UTMs, a página e a origem, desafio, investimento, cidade e UF. |
| Verificações de desenvolvimento | Os 37 testes automatizados, lint, TypeScript e build passaram antes da publicação. |

A validação utilizou um cadastro fictício com bloqueio de rastreadores externos no navegador. A conferência posterior reutilizou o mesmo card. O encerramento documental registra essas verificações já concluídas.

O [contrato do webhook](./QUALIFICACAO-LOCAL.md#correspondência-com-o-card-comercial) detalha a correspondência entre as 20 chaves do JSON e os 19 campos do card.
