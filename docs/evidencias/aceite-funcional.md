# Aceite funcional com mock

- A suíte local exercitou regras de preço, frações, HALF_UP, validação do contrato, ausência de dados sensíveis nos erros e logs, timeout, rejeição integral, referências, minimização, cache, candidatos e controle de tentativas.
- A integração simulada usou o endpoint REST e o cliente do aplicativo, exigiu seleção humana, bloqueou confirmação enquanto havia pendências e gravou uma única vez o orçamento sintético de R$ 100,00 no SQLite do host. A API também foi iniciada por `npm run dev:mock` para o ensaio direto via loopback.
- No simulador iOS, Expo SQLite confirmou migração repetida, catálogo, snapshots após exclusão, idempotência e rollback. O Metro exportou um bundle Android; a execução Android permanece pendente.
- Rastreabilidade de requisitos e critérios está no [guia de validação](../../specs/001-orcamento-inteligente/quickstart.md#cenários-e-rastreabilidade). A verificação simulada não comprova resultados do provedor real. Ver [aceite operacional](aceite-operacional.md).

Validação final com Node.js 24.24.0: **11 testes do aplicativo/domínio e 12 do backend**, todos aprovados. Também passaram ESLint, TypeScript e `git diff --check`. A execução comum usa mocks, fixtures e portas efêmeras em loopback.

## Revisão de 13/12/2026

O teste com três serviços passou a usar arquivo SQLite temporário e nova conexão após a gravação. A leitura verificou identificadores, ordem, quantidades, unidades, preços, subtotais e total. O mesmo cenário foi executado no [Expo Go](ios.md).

| Serviço | Quantidade | Preço unitário | Subtotal |
|---|---:|---:|---:|
| Pintura de parede | 2,5 m² | R$ 25,00 | R$ 62,50 |
| Instalação de tomada | 3 un | R$ 45,00 | R$ 135,00 |
| Instalação de piso | 10 m² | R$ 65,00 | R$ 650,00 |
| **Total** | | | **R$ 847,50** |

A execução de `npm run validate` passou com 13 testes do aplicativo e 13 do backend, lint, tipos e verificação do diff. Os novos testes de revisão cobrem contagem de itens pendentes, gratuidade e reinclusão com nova seleção. A suíte de aceite automatiza a confirmação e não comprova o toque no diálogo.

A auditoria da especificação 001 encontrou 55 de 59 tarefas marcadas. Continuam abertas T050 (calibração e comparação dos prompts), T051 (latência e falhas), T053 (Android com TalkBack) e T054 (iOS com VoiceOver). Não houve chamada ao Gemini nesta rodada. Os erros relatados com o provedor real continuam sem diagnóstico conclusivo.
