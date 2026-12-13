# Checklist de Testes e regressões da 001

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de testes e regressões da 001 antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK036 As evidências distinguem host, simulação e dispositivo? [Roteiro, Aceite por plataforma]
- [x] CHK037 A regressão inclui seleção manual, evidências, privacidade e erros da IA? [RF-014, Roteiro I]
- [x] CHK038 O orçamento inteligente corrigido mantém a origem? [RF-006]
- [x] CHK039 Os módulos da 002 têm aceite offline separado da regressão local? [CS-007]
- [x] CHK040 O roteiro identifica falhas e falta de dispositivos como pendências? [Constituição VII, Roteiro, Aceite por plataforma]

## Notas

Avaliação documental solicitada em 13/12/2026 — 5 de 5 critérios atendidos. O roteiro distingue A–H offline de I com mock. A prova nativa permanece obrigatória para o aceite.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
