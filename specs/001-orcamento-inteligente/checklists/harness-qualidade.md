# Checklist de Harness Engineering e qualidade — Orçamento Inteligente

**Objetivo** — Auditar os controles do desenvolvimento e a rastreabilidade de validação.
**Criado em** — 2026-12-11
**Funcionalidade** — [001-orcamento-inteligente](../spec.md)

**Nota** — Checklist especializado do `$speckit-checklist`.
**Responsável pela revisão** — Revisor dos requisitos e do plano.
**Significado das marcas** — `[x]` registra atendimento do critério documental após revisão. A execução da implementação exige evidência própria.

## Orientação e verificações

- [x] CHK001 O plano identifica AGENTS.md, Agent Skills, contexto mínimo por mudança e separação entre agentes de desenvolvimento e IA do produto? [Completude, Constituição VI, Plano §Harness Engineering e validação]
- [x] CHK002 Lint, TypeScript strict, testes, Git Hooks e supervisão humana têm comandos, escopos ou momentos de verificação definidos e distinguem recursos planejados dos existentes? [Clareza, Constituição VI–VII, Plano §§Contexto técnico e Harness Engineering e validação, Quickstart §Comandos previstos]
- [x] CHK003 O plano define testes automatizados com mocks e integração real separada, com resultados esperados para regras financeiras, falhas da IA e catálogo? [Cobertura, Constituição VII, CS-002/CS-004/CS-010, Quickstart §§Cenários e rastreabilidade e Ensaio integrado com Gemini]
- [x] CHK004 As decisões arquiteturais e dependências têm registro de justificativa e critérios claros para promover o registro a ADR? [Rastreabilidade, Constituição VII, Plano §Harness Engineering e validação, Research §§1–5]
- [x] CHK005 O uso opcional de MCP é descrito com finalidade de desenvolvimento, limite de acesso e alternativa documentada? [Clareza, Constituição VI, Plano §Harness Engineering e validação, Research §Pendências operacionais]

## Rastreabilidade e aceite

- [x] CHK006 Cada requisito e critério de sucesso tem vínculo explícito com cenário ou evidência esperada que possa ser levado às futuras tarefas? [Rastreabilidade, Lacuna, Constituição V/VII, Spec §Requisitos e §Critérios de sucesso, Quickstart §Cenários e rastreabilidade]
- [x] CHK007 Os critérios de revisão humana e de aceite distinguem validação do documento, testes automatizados e evidência operacional? [Consistência, Constituição V–VII, Plano §Verificação da constituição, Quickstart §Ensaio integrado com Gemini]

## Notas

Os achados abaixo registram a auditoria inicial. A revalidação ao final indica as correções documentais.

- As marcas pertencem ao revisor. `$speckit-implement` consulta as marcas sem alterá-las. O [checklist geral](requirements.md) segue o ciclo de Specify e Clarify.
- **Importante documental — CHK002.** O plano declara ESLint e `eslint-config-expo` ausentes, mas o workspace passou a listar ambos no manifesto, junto da configuração ESLint. Atualizar o inventário e distinguir presença de evidência de execução.
- **Importante documental — CHK006.** O guia descreve cenários e camadas, mas não mapeia explicitamente RF-001 a RF-017 e CS-001 a CS-010. Acrescentar o vínculo na documentação ou como critério verificável das futuras tarefas.
- **Melhoria opcional — CHK004 e CHK005.** A pesquisa documenta decisões e alternativas. ADRs separados para decisões compartilhadas e MCP de consulta são extensões condicionais. A falta dessas extensões não impede esta etapa.
- **Validações futuras — CHK002, CHK003 e CHK007.** Hooks, scripts, lint, mocks e testes reais são controles previstos no desenho. A execução deve ser documentada na etapa correspondente.

### Revalidação documental de 2026-12-11

- CHK002 tem inventário corrigido e separação dos comandos disponíveis e previstos. CHK006 tem [mapa de requisitos e critérios](../quickstart.md#cenários-e-rastreabilidade). O registro de decisões permanece na pesquisa, com MCP e ADRs separados opcionais.
