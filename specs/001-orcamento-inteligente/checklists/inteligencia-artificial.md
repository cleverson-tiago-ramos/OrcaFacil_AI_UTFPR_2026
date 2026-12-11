# Checklist de Inteligência Artificial — Orçamento Inteligente

**Objetivo** — Auditar a interpretação, a recuperação e os limites da decisão automatizada.
**Criado em** — 2026-12-11
**Funcionalidade** — [001-orcamento-inteligente](../spec.md)

**Nota** — Checklist especializado do `$speckit-checklist`.
**Responsável pela revisão** — Revisor dos requisitos e do plano.
**Significado das marcas** — `[x]` registra atendimento do critério documental após revisão. A execução da implementação exige evidência própria.

## Extração e proteção

- [x] CHK001 Os papéis, as instruções fixas e a separação do texto do usuário estão descritos, com exemplos Zero-Shot e Few-Shot e comparação prevista? [Completude, Research §2, Plano §Pipeline]
- [x] CHK002 A cadeia de extração, validação, recuperação e classificação delimita as responsabilidades de cada etapa e explica como o contexto recuperado é usado no RAG? [Clareza, Research §§2–3, Plano §Pipeline]
- [x] CHK003 O modelo, parâmetros de geração, JSON estruturado e validações Zod estão definidos com tratamento de bloqueio, truncamento e campos obrigatórios? [Completude, RF-007, Research §2, Contrato §Erros]
- [x] CHK004 Os documentos definem quais combinações de esquema, estado e evidência geram pendência revisável e quais invalidam a resposta inteira? [Consistência, Lacuna, RF-002/RF-007/RF-011/RF-017, CS-004/CS-006, Research §4, Contrato §Resposta 200]
- [x] CHK005 Os guardrails definem autoridade da IA, verificação de referências e evidência, limites do texto não confiável e confirmação humana? [Cobertura, RF-002/RF-006/RF-017, Plano §Segurança e privacidade]

## Recuperação e degradação

- [x] CHK006 O desenho define embeddings, dimensão, cosseno, isolamento dos candidatos e regras distintas para correspondência inequívoca, ambígua ou inexistente? [Clareza, RF-002, CS-010, Research §3, Contrato §Resposta 200]
- [x] CHK007 A calibração tem critérios reproduzíveis de precisão e cobertura, divisão dos dados e gatilhos de recalibração? [Mensurabilidade, Lacuna, Research §3, Quickstart §Ensaio integrado com Gemini]
- [x] CHK008 A alternativa de seleção manual está especificada quando a calibração não é aprovada, com candidato indisponível ou com evidência insuficiente? [Cobertura, RF-002/RF-005, Research §3, Plano §Pipeline, Contrato §Resposta 200]
- [x] CHK009 Os prazos e a ausência de retentativas são coerentes e o roteiro prevê evidências separadas de indisponibilidade, quota, latência e acesso aos modelos? [Consistência, RF-007/RF-015, CS-004, Research §4 e §Pendências operacionais, Contrato §Erros, Quickstart §Ensaio integrado com Gemini]

## Notas

Os achados abaixo registram a auditoria inicial. A revalidação ao final indica as correções documentais.

- As marcas pertencem ao revisor. `$speckit-implement` consulta as marcas sem alterá-las. O [checklist geral](requirements.md) segue o ciclo de Specify e Clarify.
- **Bloqueante documental — CHK004.** O plano rejeita campos inventados, a pesquisa permite pendência sem evidência verificável e o contrato exige trechos fundamentados. Falta uma matriz que distinga ausência ou ambiguidade legítima, afirmação explícita sem suporte e resposta inválida, com resultado esperado em cada fronteira. Isso muda o contrato e o comportamento de revisão.
- **Importante documental — CHK007.** Há conjunto mínimo de 30 ocorrências, separação de conjuntos e meta de zero associações erradas no conjunto de validação. A condição de cobertura «que cubra equivalências reais» não tem mínimo mensurável. A seleção manual está prevista enquanto não houver aprovação.
- **Validações futuras — CHK007 e CHK009.** Acesso aos dois modelos, quota, escores calibrados e latência a frio e a quente ainda exigem evidência do ensaio. A meta de p95 precisa de protocolo amostral e condições de medição.

### Revalidação documental de 2026-12-11

- CHK004 resolvido pela [matriz A/B/C](../contracts/orcamento-inteligente.md#classificação-e-evidência-verificável), com intervalos e checagem contra o original. CHK007 e CHK009 têm critérios mensuráveis, separação de ajuste e aceitação, alternativa manual e [ensaios pendentes](../quickstart.md#evidências-operacionais-pendentes). T02, T03 e T11 registram os cenários.
