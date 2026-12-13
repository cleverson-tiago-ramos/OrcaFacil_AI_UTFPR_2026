# Aceite funcional com mock

- A suíte local exercitou regras de preço, frações, HALF_UP, validação do contrato, ausência de dados sensíveis nos erros e logs, timeout, rejeição integral, referências, minimização, cache, candidatos e controle de tentativas.
- A integração simulada usou o endpoint REST e o cliente do aplicativo, exigiu seleção humana, bloqueou confirmação enquanto havia pendências e gravou uma única vez o orçamento sintético de R$ 100,00 no SQLite do host. A API também foi iniciada por `npm run dev:mock` para o ensaio direto via loopback.
- No simulador iOS, Expo SQLite confirmou migração repetida, catálogo, snapshots após exclusão, idempotência e rollback. O Metro exportou um bundle Android; a execução Android permanece pendente.
- Rastreabilidade de requisitos e critérios está no [guia de validação](../../specs/001-orcamento-inteligente/quickstart.md#cenários-e-rastreabilidade). A verificação simulada não comprova resultados do provedor real. Ver [aceite operacional](aceite-operacional.md).

Validação final com Node.js 24.24.0: **11 testes do aplicativo/domínio e 12 do backend**, todos aprovados. Também passaram ESLint, TypeScript e `git diff --check`. A execução comum usa mocks, fixtures e portas efêmeras em loopback.
