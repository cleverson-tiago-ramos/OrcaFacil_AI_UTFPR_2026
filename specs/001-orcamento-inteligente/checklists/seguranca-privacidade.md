# Checklist de Segurança e privacidade — Orçamento Inteligente

**Objetivo** — Auditar credenciais, fronteiras de validação, minimização e exposição da API.
**Criado em** — 2026-12-11
**Funcionalidade** — [001-orcamento-inteligente](../spec.md)

**Nota** — Checklist especializado do `$speckit-checklist`.
**Responsável pela revisão** — Revisor dos requisitos e do plano.
**Significado das marcas** — `[x]` registra atendimento do critério documental após revisão. A execução da implementação exige evidência própria.

## Fronteiras e dados

- [x] CHK001 A guarda da chave no backend, os arquivos de ambiente ignorados, o exemplo sem valores reais e a configuração pública do mobile estão delimitados? [Completude, Constituição IV, Plano §Segurança e privacidade, Quickstart §Preparação]
- [x] CHK002 As fronteiras de validação cliente–backend e backend–Gemini estão definidas, inclusive limites de texto, catálogo, corpo e ocorrências? [Clareza, RF-007/RF-008, Plano §Contexto técnico, Contrato §§Requisição e Erros]
- [x] CHK003 A minimização do texto e do catálogo descreve dados a remover, evidência após filtragem e o tratamento de informações pessoais quando a filtragem não puder ser confirmada? [Cobertura, Lacuna, RF-009, CS-005, Plano §Segurança e privacidade, Research §4]
- [x] CHK004 O contrato e o plano proíbem autoridade da IA sobre preços, alterações de catálogo e persistência e cobrem texto e descrições como entradas não confiáveis? [Consistência, RF-003/RF-006/RF-017, Plano §Segurança e privacidade, Contrato §POST]

## Abuso e observabilidade

- [x] CHK005 Os limites por IP e concorrência distinguem 429 interno de quota do provedor e documentam quais controles protegem a API no ambiente de ensaio escolhido? [Clareza, RF-007/RF-015, Plano §Segurança e privacidade, Contrato §Erros]
- [x] CHK006 A política de logs descreve metadados permitidos e supressão de texto, credenciais, dados pessoais e erros brutos, com verificação planejada? [Mensurabilidade, RF-009, CS-005, Plano §Segurança e privacidade, Quickstart §Cenários e rastreabilidade]

## Notas

Os achados abaixo registram a auditoria inicial. A revalidação ao final indica as correções documentais.

- As marcas pertencem ao revisor. `$speckit-implement` consulta as marcas sem alterá-las. O [checklist geral](requirements.md) segue o ciclo de Specify e Clarify.
- **Importante documental — CHK003.** A minimização reconhece cobertura limitada em texto livre. Faltam exemplos verificáveis que cubram solicitação e descrição de catálogo, além do procedimento quando a filtragem for inconclusiva. A restrição a dados sintéticos no ensaio está registrada.
- **Validações futuras — CHK001, CHK005 e CHK006.** A exclusão efetiva de segredos, a configuração de exposição da API e a inspeção de payloads e logs dependem do ambiente implementado.

### Revalidação documental de 2026-12-11

- CHK003 resolvido em RF-009, CS-005 e na matriz do [contrato](../contracts/orcamento-inteligente.md#classificação-e-evidência-verificável). T08 cobre minimização no pedido e catálogo e bloqueio antes do provedor. Inspeção de payloads, logs e exposição do ambiente segue sem evidência de execução.
