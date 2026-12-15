# Auditoria da 002 · 13/12/2026

Base `243d17e`. [47 tarefas e dependências](../../specs/002-gestao-orcamentos/tasks.md) confrontadas com os artefatos abaixo. 44 concluídas (93,62% por contagem simples). Três abertas. [Retomada nativa em 14a6920](nativo-14a6920/README.md). A aprovação dos checklists é documental.

## Evidências por tarefa

Para as tarefas verificadas no host vale o ambiente e o comando da [regressão](002-regressao.md). Os links da tabela detalham métodos e resultados. As rotas nativas usaram o [roteiro A–I](../../specs/002-gestao-orcamentos/quickstart.md).

| Tarefas e resultado observado | Evidência |
|---|---|
| T001 base e ferramentas, T002 expo-file-system direto compatível | [Ambiente](002-ambiente.md) |
| T003 fixture v1, T004 banco isolado e suíte, T005 versões, T006 origem e gravação única | [Banco](002-banco.md) |
| T007 matriz, T009 tokens e contraste, T013 controles, T014 pilha e retorno | [Interface](002-interface.md) |
| T008 transações, T010 migração incremental, T011 validação, T012 gravação, T015 suíte de desenvolvimento | [Banco](002-banco.md) e [SQLite iOS](002/002-sql.png) |
| T016 itens, T017 concorrência e cancelamento, T018 fábrica, T019 confirmação, T020 revisão, T021 catálogo e rota, T022 persistência e HALF_UP | [Manual](002-manual.md) e [iOS](002-ios.md) |
| T023 filtros, T024 consultas, T025 normalização, T026 leitura, T027 lista, T028 detalhe, T029 navegação após salvar | [Histórico](002-historico.md) |
| T030 projeção, T031 dublês, T032 HTML e quebras, T033 visualização e seletor, T034 emissão e cache, T036 ações no detalhe | [PDF](../../tests/unit/pdf.test.ts), [arquivo](../../tests/unit/arquivo-pdf.test.ts) e [iOS](002-ios.md) |
| T035 concluída, PDFs recebidos nas duas plataformas | [Paginação](002-paginacao.md) |
| T037 testes, T038 indicadores, T039 agregação, T040 atalhos e recentes | [Painel](002-painel.md) |
| T041 catálogo e T042 solicitação inteligente preservados | [Catálogo](002/002-catalogo.png), [inteligente](002/002-ia.png) |
| T043 validação e mock | [Regressão](002-regressao.md) |
| T044 parcial e T045 parcial | [Android](002-android.md) e [iOS](002-ios.md) |
| T046 decisões e apresentação | [ADR](../adr/gestao-orcamentos.md) e [roteiro](002-demonstracao.md) |
| T047 aberta | Aguarda T044 e T045 para fechar a matriz e repetir a validação antes de Converge |

## Requisitos e critérios

| Requisitos | Critérios | Cobertura e limite |
|---|---|---|
| RF-001, RF-002, RF-003, RF-004 | CS-001, CS-002 | Manual de R$ 847,50 e duas linhas de R$ 5,01 no host, Android e iOS. Modo avião no Android com Metro via ADB. Falta partida autônoma offline no iOS. |
| RF-005, RF-006, RF-007 | CS-003, CS-004 | Migração, origens, snapshots e busca no host e nos dois sistemas. Ordenação e desempate cobertos no host. |
| RF-008, RF-009 | CS-003, CS-006 | Soma de R$ 1.695,00 e limite de cinco recentes verificados no host e nas duas plataformas. |
| RF-010, RF-011 | CS-005, CS-007 | Recebimento local e quatro páginas nas duas plataformas. Falhas com dublês. Reemissão inteligente em outra data recebida offline no Android. Verificar recuperação do cache e equivalência por origem no iOS. |
| RF-012, RF-013 | CS-006 | Componentes e contraste revisados. Falta escuta com os dois leitores e a matriz completa por plataforma. |
| RF-014 | CS-007 | Fluxos locais e regressão com mock separados. Falta comprovar a sessão completa sem rede no iOS. |

A cobertura indica rastreabilidade. O aceite integral continua aberto. Separadamente, a [001](../../specs/001-orcamento-inteligente/tasks.md) mantém T050 e T051 para calibração e latência reais e T053 e T054 para ensaios nativos. A associação automática permanece desabilitada.

[Atualização de 14/12 com resultados por critério e limitações da escuta](nativo-14a6920/acessibilidade.md)

**Atualização de 15/12/2026** · [Aceite do APK 1.0.1](apk-1.0.1/README.md). O mock passou para HTTPS independente do Mac. Descarte aprovado no binário Android. T044 segue parcial pela acessibilidade e cobertura operacional restante. Os procedimentos anteriores de túnel são históricos.
