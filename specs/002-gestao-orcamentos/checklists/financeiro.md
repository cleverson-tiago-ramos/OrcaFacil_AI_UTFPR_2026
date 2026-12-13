# Checklist de Domínio financeiro e snapshots

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de domínio financeiro e snapshots antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK010 A precisão e a política de arredondamento por linha são inequívocas? [RF-002, CS-002]
- [x] CHK011 Preço gratuito, frações proibidas e limites monetários têm resultados distintos? [Casos de borda, Roteiro C]
- [x] CHK012 A captura de preço distingue edição de quantidade e reinclusão? [História 1 §5]
- [x] CHK013 O histórico e o PDF preservam os dados mesmo após exclusão do serviço? [RF-005, CS-003]
- [x] CHK014 A revisão parcial e o bloqueio de confirmação são compatíveis? [RF-003]

## Notas

Avaliação documental solicitada em 13/12/2026 — 5 de 5 critérios atendidos. A quantidade canônica foi explicitada no modelo. Os exemplos de R$ 10,02 e de reajuste distinguem as regras.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
