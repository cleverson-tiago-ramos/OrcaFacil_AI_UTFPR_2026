# Checklist de Histórico e detalhamento

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de histórico e detalhamento antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK019 A ordem inclui instantes completos e desempate estável? [RF-005]
- [x] CHK020 A busca literal normalizada cobre acentos, duplicatas e nomes históricos? [RF-007, CS-004]
- [x] CHK021 Os limites locais isolados e combinados e o período invertido têm regras claras? [Modelo, Datas, RF-007]
- [x] CHK022 O detalhe prevê ausência de registro e retorno com filtros e foco? [RF-009, RF-013]

## Notas

Avaliação documental solicitada em 13/12/2026 — 4 de 4 critérios atendidos. A chave de comparação temporal agora é comum a bases mistas. A consulta mantém uma linha por ID.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
