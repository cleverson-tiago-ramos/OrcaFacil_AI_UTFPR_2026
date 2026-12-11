# Checklist de Experiência mobile — Orçamento Inteligente

**Objetivo** — Auditar os estados da tela, a revisão e a acessibilidade básica.
**Criado em** — 2026-12-11
**Funcionalidade** — [001-orcamento-inteligente](../spec.md)

**Nota** — Checklist especializado do `$speckit-checklist`.
**Responsável pela revisão** — Revisor dos requisitos e do plano.
**Significado das marcas** — `[x]` registra atendimento do critério documental após revisão. A execução da implementação exige evidência própria.

## Estados e recuperação

- [x] CHK001 Os estados vazio, carregando e bloqueio de solicitações simultâneas estão descritos com critérios verificáveis? [Cobertura, RF-001/RF-008/RF-015, CS-009/CS-010, Spec §História 3]
- [x] CHK002 A preservação integral do texto, nova tentativa explícita, edição, erros em pt-BR e ausência de resultado persistido em falha estão consistentes com o contrato? [Consistência, RF-007/RF-015, CS-004, Contrato §Erros]
- [x] CHK003 O resultado para zero ocorrências, falhas e extrapolação dos limites de texto, catálogo ou ocorrências está definido com mensagens ou ações esperadas? [Cobertura, Lacuna, RF-001/RF-007, Plano §Contexto técnico, Contrato §§Resposta 200 e Erros]
- [x] CHK004 A confirmação de descarte e o destino do resultado de uma chamada concluída depois que a pessoa sair da tela têm critérios explícitos? [Cobertura, Lacuna, RF-015/RF-016, CS-009, Quickstart §Cenários e rastreabilidade]

## Revisão e plataformas

- [x] CHK005 A revisão especifica distinção entre inexistência e ambiguidade, edição, escolha manual, remoção, total parcial e confirmação final? [Completude, RF-002/RF-004/RF-005/RF-006, CS-003/CS-010, Spec §História 2, Contrato §Resposta 200]
- [x] CHK006 Existem critérios verificáveis de nomes acessíveis, anúncio de erros e carregamento, foco na revisão e uso com fonte ampliada? [Mensurabilidade, Lacuna, Spec §§Histórias 1–3, Plano §Contexto técnico, Quickstart §Cenários e rastreabilidade]
- [x] CHK007 Android e iOS têm cobertura de cenários equivalente e o guia distingue evidência esperada de validação já realizada? [Rastreabilidade, Constituição II, Plano §Contexto técnico, Quickstart §§Preparação e Ensaio integrado com Gemini]

## Notas

Os achados abaixo registram a auditoria inicial. A revalidação ao final indica as correções documentais.

- As marcas pertencem ao revisor. `$speckit-implement` consulta as marcas sem alterá-las. O [checklist geral](requirements.md) segue o ciclo de Specify e Clarify.
- **Importante documental — CHK003 e CHK004.** O contrato cobre zero ocorrências e limites, mas falta alinhar os critérios mobile e definir o destino do resultado tardio após descarte. Ignorar respostas após timeout consta da pesquisa, mas não resolve explicitamente a saída confirmada.
- **Importante documental — CHK006.** Acessibilidade básica ficou sem critérios de aceite e sem passos no roteiro. Definir rótulos, anúncios de estado e erro e foco com TalkBack/VoiceOver, além da legibilidade com fonte ampliada.
- **Validação futura — CHK007.** Os ensaios de Android e iOS estão previstos. Não há evidência de execução em dispositivos reais.

### Revalidação documental de 2026-12-11

- CHK003 e CHK004 cobertos pelo contrato e RF-015, CS-009 e T09. CHK006 coberto por RF-019, CS-012 e T10. A execução com leitores de tela e em Android e iOS permanece pendente.
