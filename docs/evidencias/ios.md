# iOS

O aplicativo abriu no Expo Go do simulador iPhone 17 com iOS 26.5. A suíte nativa exibiu aprovação para catálogo e migrações, snapshots, confirmação idempotente e rollback. A tela de orçamento exibiu o caso de catálogo vazio e o atalho de cadastro.

O roteiro completo com VoiceOver, navegação interativa, timeout e confirmação manual ainda precisa de execução documentada. O ensaio Gemini real permanece separado.

[Captura do resultado SQLite no simulador](ios-sqlite.png).

## Ensaio de 13/12/2026

No iPhone 17 com iOS 26.5 e Expo Go, a rota de desenvolvimento `/__testes-sqlite?executar=aceite` usou o backend simulado no cenário `completa`. O executor cadastrou os serviços, reabriu o banco, simulou as escolhas e a confirmação, fechou a conexão e conferiu o total e os três itens em nova conexão. O banco temporário foi removido pelo executor. [Resultado de R$ 847,50](ios-aceite-84750.png).

Uma [prévia com um item sintético](ios-previa-revisao.png) mostrou o cabeçalho, a solicitação recolhida, a sugestão, a quantidade com vírgula e o rodapé bloqueado. A prévia usou dados injetados sem gravação e foi removida. A reinclusão e a nova consulta ao catálogo na seleção foram adicionadas depois da captura. T054 segue aberta para interação manual, VoiceOver e cenários de falha.

## Retomada em 14a6920 · 13/12/2026

iPhone 17 no simulador iOS 26.5. [SQLite](nativo-14a6920/i-1.png), [três serviços com mock](nativo-14a6920/i-aceite.png) e [falhas sem nova gravação](nativo-14a6920/i-erros.png). O XCTest digitou “Pintar 2,5 m²”, gerou proposta simulada e verificou o botão bloqueado com [uma pendência](nativo-14a6920/i-pendente.png). A escolha explícita de pintura liberou o [total de R$ 62,50](nativo-14a6920/i-associado.png). Essa proposta não foi salva. T054 permanece aberta para o roteiro com VoiceOver em aparelho. [Procedimento humano](nativo-14a6920/README.md#procedimento-humano).

## Complemento de 14/12/2026

O XCTest confirmou o rótulo acessível do alerta de resposta inválida, a retenção do texto, a ausência de confirmação e a nova tentativa disponível. [Alerta e diagnóstico](nativo-14a6920/auditoria.txt). Falta ouvir o anúncio real.

[Atualização de 14/12 com resultados por critério e limitações da escuta](nativo-14a6920/acessibilidade.md)
