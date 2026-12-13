# Checklist de PDF e compartilhamento

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de pdf e compartilhamento antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK027 Os campos permitidos, datas e dados privados excluídos estão enumerados? [RF-010, RF-011]
- [x] CHK028 O documento exige conteúdo literal e independência de recursos externos? [Interfaces, PDF §2]
- [x] CHK029 A paginação A4 define títulos, quebras, total único e nomes extensos? [CS-005, Roteiro G]
- [x] CHK030 Há regras para arquivo ausente, troca de orçamento e indisponibilidade de visualizador? [CS-007, Roteiro H]
- [x] CHK031 Cancelamento, falha e retorno inconclusivo impedem alegação de entrega? [RF-011, Pesquisa §5]

## Notas

Avaliação documental solicitada em 13/12/2026 — 5 de 5 critérios atendidos. O contrato diferencia falha de abertura e falha de compartilhamento e restringe os dados exportáveis.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
