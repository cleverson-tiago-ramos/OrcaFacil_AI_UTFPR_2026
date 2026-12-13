# Checklist de Orçamento manual

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de orçamento manual antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK015 Há caminho definido para catálogo vazio e retorno à criação? [História 1 §1]
- [x] CHK016 Inclusões repetidas, quantidade inicial e unidade do catálogo estão definidas? [RF-001, Interfaces, Revisão]
- [x] CHK017 Correção, remoção e descarte protegem os dados da revisão? [RF-003, Casos de borda]
- [x] CHK018 O aceite diferencia cancelar, salvar e repetir após falha? [RF-004, CS-001, CS-002]

## Notas

Avaliação documental solicitada em 13/12/2026 — 4 de 4 critérios atendidos. A história 1 e os casos B a D relacionam edição, confirmação humana e persistência única.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
