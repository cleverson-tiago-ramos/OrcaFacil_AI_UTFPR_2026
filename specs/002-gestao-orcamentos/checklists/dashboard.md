# Checklist de Dashboard e indicadores

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de dashboard e indicadores antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK023 A abrangência de quantidade e valor orçado independe dos filtros? [RF-008]
- [x] CHK024 A soma exclui propostas e reemissões e inclui gratuitos? [CS-003, Casos de borda]
- [x] CHK025 Cinco recentes, quatro atalhos e atualização no retorno estão definidos? [RF-008, RF-009]
- [x] CHK026 Erro de leitura, estouro e ausência de dados são distinguíveis? [Roteiro F]

## Notas

Avaliação documental solicitada em 13/12/2026 — 4 de 4 critérios atendidos. A leitura de cabeçalhos evita dupla contagem. O caso F especifica os valores e a recuperação esperados.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
