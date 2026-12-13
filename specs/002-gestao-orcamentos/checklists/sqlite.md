# Checklist de Migração e integridade referencial

**Objetivo** — Avaliar a clareza e a cobertura dos requisitos de migração e integridade referencial antes da implementação.

**Criado em** — 13/12/2026 · [Especificação](../spec.md) · [Plano](../plan.md)

**Responsabilidade** — O revisor controla os marcadores. [x] indica aprovação da qualidade do requisito, sem atestar implementação.

## Clareza, coerência e cobertura

- [x] CHK005 A passagem de banco vazio e v1 para v2 inclui reabertura idempotente? [Modelo, Migração, CS-003]
- [x] CHK006 O legado preserva IDs, valores e origens dos itens sem confundir a origem do orçamento? [RF-006]
- [x] CHK007 A proteção contra itens órfãos é exigida na própria conexão de escrita? [Pesquisa §1, Roteiro A]
- [x] CHK008 A falha antes da confirmação da migração e a versão futura têm recuperação definida? [CS-007, Roteiro A]
- [x] CHK009 A diferença entre repetição idêntica e conflito está explícita? [Modelo, Migração §5]

## Notas

Avaliação documental solicitada em 13/12/2026 — 5 de 5 critérios atendidos. A sequência de atualização preserva a base v1 e exige integridade na conexão efetiva. O roteiro A inclui falhas e nova abertura.

Referências auxiliares — [Modelo](../data-model.md), [Interfaces](../contracts/interfaces.md), [Pesquisa](../research.md) e [Roteiro](../quickstart.md). O comando `$speckit-implement` consulta os marcadores sem alterá-los.

Aprovação documental formal do revisor em 13/12/2026.
