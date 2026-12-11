# Checklist de Regras financeiras — Orçamento Inteligente

**Objetivo** — Auditar preços, quantidades, snapshots e critérios de confirmação.
**Criado em** — 2026-12-11
**Funcionalidade** — [001-orcamento-inteligente](../spec.md)

**Nota** — Checklist especializado do `$speckit-checklist`.
**Responsável pela revisão** — Revisor dos requisitos e do plano.
**Significado das marcas** — `[x]` registra atendimento do critério documental após revisão. A execução da implementação exige evidência própria.

## Validação e cálculo

- [x] CHK001 O Service Snapshot tem campos, momento de captura, regras de substituição e reinclusão e comportamento após edição ou exclusão do catálogo definidos de forma consistente? [Consistência, RF-003/RF-006/RF-011, CS-001/CS-007, Modelo §Entidades persistidas]
- [x] CHK002 A unidade assumida, a incompatibilidade, a ausência de quantidade e a permissão de frações têm condições verificáveis e exemplos de aceite? [Cobertura, RF-010/RF-011, CS-006, Spec §§Histórias 1–2]
- [x] CHK003 As representações de preço e quantidade, o HALF_UP por item e a soma dos subtotais arredondados têm precisão e exemplos demonstráveis, incluindo limites numéricos? [Mensurabilidade, RF-004/RF-012, CS-002, Modelo §Regras e estados]
- [x] CHK004 O bloqueio por pendências, a exclusão dos itens pendentes do total parcial, a confirmação humana e a imutabilidade dos valores confirmados estão alinhados? [Consistência, RF-004/RF-006, CS-003/CS-007, Modelo §§Entidades persistidas e Regras e estados]

## Consolidação e persistência

- [x] CHK005 A consolidação preserva identificação, unidade, preço, contexto e regras de validação quando os snapshots elegíveis têm permissões de fracionamento diferentes? [Cobertura, Lacuna, RF-013/RF-014, CS-008, Modelo §Regras e estados]
- [x] CHK006 A política de preço zero e o tratamento de valores fora da faixa estão claramente vinculados à especificação e ao ponto em que a edição ou finalização deve ser bloqueada? [Clareza, Lacuna, RF-003/RF-004/RF-006, Modelo §§Entidades persistidas e Regras e estados]
- [x] CHK007 O planejamento descreve a gravação atômica e o resultado esperado diante de falha de persistência ou repetição da confirmação? [Cobertura, RF-006, CS-003, Plano §Pipeline, Modelo §Entidades persistidas, Quickstart §Cenários e rastreabilidade]

## Notas

Os achados abaixo registram a auditoria inicial. A revalidação ao final indica as correções documentais.

- As marcas pertencem ao revisor. `$speckit-implement` consulta as marcas sem alterá-las. O [checklist geral](requirements.md) segue o ciclo de Specify e Clarify.
- **Importante documental — CHK005.** O modelo escolhe o primeiro snapshot elegível para validar a quantidade consolidada. O guia não prevê o caso de permissões divergentes com mesma unidade e preço, nem a validação de uma edição posterior do item consolidado.
- **Importante documental — CHK006.** O modelo admite preço não negativo, portanto inclui R$ 0,00, sem decisão explícita na especificação. O tratamento de estouro prevê erro, mas não indica com clareza seu efeito na edição e no bloqueio de confirmação. Registrar a interpretação e os cenários de fronteira.

### Revalidação documental de 2026-12-11

- CHK005 e CHK006 resolvidos em [Regras e estados](../data-model.md#regras-e-estados), RF-014 e RF-018. T06 e T07 cobrem gratuidade, limites e snapshots com fracionamento diferente. T05 cobre imutabilidade, persistência e substituição.
