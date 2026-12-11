# Checklist de Controle de escopo — Orçamento Inteligente

**Objetivo** — Auditar os limites da funcionalidade e as dependências essenciais.
**Criado em** — 2026-12-11
**Funcionalidade** — [001-orcamento-inteligente](../spec.md)

**Nota** — Checklist especializado do `$speckit-checklist`.
**Responsável pela revisão** — Revisor dos requisitos e do plano.
**Significado das marcas** — `[x]` registra atendimento do critério documental após revisão. A execução da implementação exige evidência própria.

## Limites e dependências

- [x] CHK001 A especificação e o plano delimitam catálogo mínimo, criação inteligente, confirmação e persistência, mantendo fora entregas completas de histórico, PDF, compartilhamento, dashboard e criação manual? [Consistência, Constituição VIII, Spec §Premissas, Plano §Resumo]
- [x] CHK002 As partes mínimas do catálogo e da persistência necessárias ao fluxo e sua relação com o orçamento manual e as futuras leituras estão claras o suficiente para decompor as tarefas? [Completude, Lacuna, RF-006/RF-008/RF-010/RF-012, Plano §Resumo, Modelo §Entidades persistidas]
- [x] CHK003 A proposta preserva simplicidade, catálogo local, backend isolado e exclusões de autenticação e infraestrutura complexa? [Consistência, Constituição I/II/IV/VIII, Plano §§Contexto técnico e Estrutura do projeto, Research §1]
- [x] CHK004 A demonstração simulada está identificada como contingência e o ensaio real permanece uma evidência distinta? [Clareza, Plano §Sequência e riscos para a apresentação, Quickstart §Ensaio integrado com Gemini]

## Notas

Os achados abaixo registram a auditoria inicial. A revalidação ao final indica as correções documentais.

- As marcas pertencem ao revisor. `$speckit-implement` consulta as marcas sem alterá-las. O [checklist geral](requirements.md) segue o ciclo de Specify e Clarify.
- **Importante documental — CHK002.** O catálogo mínimo aparece como dependência e o roteiro prevê fixtures. Explicitar se a entrega exige uma interface mínima de cadastro para recuperar o estado vazio ou se depende de um fluxo externo já disponível. Fixtures de ensaio, por si, não esclarecem o caminho para o usuário.
- **Escopo auditado — CHK001 e CHK003.** Histórico, PDF, compartilhamento e dashboard completos permanecem fora da feature. Compartilhar a regra financeira ou consumir valores confirmados é uma dependência de interoperabilidade.

### Revalidação documental de 2026-12-11

- CHK002 resolvido por RF-008, CS-010, T01 e pelo [plano](../plan.md#experiência-acessível). O atalho leva ao cadastro mínimo necessário. O restante dos fluxos do MVP continua fora desta entrega.
