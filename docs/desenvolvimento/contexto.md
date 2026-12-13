# Contexto de desenvolvimento

Use a [constituição](../../.specify/memory/constitution.md), a [especificação](../../specs/001-orcamento-inteligente/spec.md) e a tarefa ativa em [tasks.md](../../specs/001-orcamento-inteligente/tasks.md) como contexto mínimo. Acrescente os artefatos conforme a atividade.

| Atividade | Contexto adicional |
|---|---|
| Arquitetura e dependências | [Plano](../../specs/001-orcamento-inteligente/plan.md) e [pesquisa](../../specs/001-orcamento-inteligente/research.md). |
| Catálogo, precisão e persistência local | [Modelo de dados](../../specs/001-orcamento-inteligente/data-model.md) e cenários financeiros do guia. |
| API, privacidade e IA | [Contrato REST](../../specs/001-orcamento-inteligente/contracts/orcamento-inteligente.md), pesquisa e dados sintéticos. |
| Teste e fechamento | [Roteiro rastreável](../../specs/001-orcamento-inteligente/quickstart.md) e [validação local](validacao.md). |

As Skills do Spec Kit conduzem as etapas. A [Skill de orçamento inteligente](../../.agents/skills/orcamento-inteligente/SKILL.md) concentra invariantes do domínio e seleção de contexto durante a execução, preservando as fontes canônicas. Registre decisões que afetem várias camadas na documentação técnica e cite o requisito afetado.

## MCP

O MCP de documentação do Gemini foi avaliado como instrumento opcional de consulta. A implementação usou as referências oficiais do SDK diretamente e manteve a documentação e o código como fontes de trabalho. A instalação de um servidor MCP pode ser retomada se houver necessidade recorrente de consulta. O produto não depende dessa integração.
