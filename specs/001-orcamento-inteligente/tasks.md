---
description: "Plano de tarefas para implementar a especificação 001-orcamento-inteligente"
---

# Tarefas de implementação — Orçamento Inteligente

[Aceite nativo de 14/12/2026](../../docs/evidencias/nativo-14a6920/README.md) · [Retorno e rolagem no XCTest](../../docs/evidencias/nativo-14a6920/retorno-ios.txt) · [Critérios e limites](../../docs/evidencias/nativo-14a6920/acessibilidade.md) · 55 de 59 concluídas. T050 e T051 seguem sem aprovação real. T053 parcial com TalkBack ativo e escuta pendente. T054 parcial com XCTest no simulador, sem escuta do VoiceOver por indisponibilidade de aparelho físico.

**Entradas** — [Constituição v1.0.0](../../.specify/memory/constitution.md), [especificação e Clarifications](spec.md), [plano](plan.md), [pesquisa](research.md), [modelo de dados](data-model.md), [contrato REST](contracts/orcamento-inteligente.md) e [guia de validação](quickstart.md).

**Revisões de requisitos** — [Geral](checklists/requirements.md), [IA](checklists/inteligencia-artificial.md), [financeiro](checklists/regras-financeiras.md), [segurança](checklists/seguranca-privacidade.md), [mobile](checklists/experiencia-mobile.md), [harness](checklists/harness-qualidade.md) e [escopo](checklists/escopo.md).

**Testes** — Preparar os testes de cada comportamento antes de implementá-lo. Confirmar falha pela ausência do comportamento e depois execução bem-sucedida. Testes comuns usam dados sintéticos, relógio controlado e adaptador falso. Ensaios reais ficam em comandos separados.

## Formato

`- [ ] TNNN [P] [USn] descrição, arquivos, dependências e aceite`. O marcador `[P]` indica trabalho em arquivos distintos que pode ocorrer em paralelo com as tarefas indicadas no mesmo grupo, após os pré-requisitos. As tarefas sem dependência individual aguardam a fase anterior quando houver. IDs são deste documento. Na matriz final, **Guia T01–T11** são cenários de [quickstart.md](quickstart.md).

Caminhos são relativos à raiz. `backend/` contém a API, `src/` o aplicativo, `tests/` os testes mobile e de domínio e `backend/tests/` os testes do servidor. Os caminhos de código abaixo são destinos para a implementação.

## Fase 1 — Configuração inicial e Harness Engineering

- [x] T001 Inventariar Node, npm, dependências Expo 58, TypeScript strict, ESLint e contratos antes de qualquer instalação, usando `package.json`, `package-lock.json`, `tsconfig.json` e `eslint.config.js`. Registrar em `docs/evidencias/ambiente.md`. Aceite — versões reais, lacunas do backend e dependências reutilizáveis identificadas.
- [x] T002 [P] Atualizar `AGENTS.md` com referências de domínio, limites de escopo, regras de execução e validação. Criar `docs/desenvolvimento/contexto.md` com fontes mínimas para cada atividade e decidir se uma Skill específica é necessária em `.agents/skills/orcamento-inteligente/SKILL.md`. Depende de T001. Aceite — contexto reproduzível e decisão justificada, reutilizando Skills existentes sempre que suficiente.
- [x] T003 [P] Preparar `.gitignore` e `backend/.env.example` para proteger chave e arquivos locais e listar porta, modelos e parâmetros necessários. Depende de T001. Aceite — arquivo real ignorado, exemplo versionável sem valores sensíveis e apenas URL pública no cliente. A chave é lida localmente e nunca aparece em argumentos, logs ou artefatos.
- [x] T004 [P] Preparar o projeto Express com TypeScript strict em `backend/package.json`, `backend/tsconfig.json`, `backend/eslint.config.js` e `backend/src/index.ts`. Fixar dependências e lockfile somente na implementação, após T001. Aceite — backend inicializa isoladamente com scripts de desenvolvimento, lint e tipos. `npm test` usa uma lista explícita de suítes unitárias e de contrato, excluindo `backend/tests/real/`. Apenas `npm run test:real` executa os ensaios reais, com habilitação explícita e credencial configurada.
- [x] T005 [P] Configurar comandos mobile e separação de escopos TypeScript em `package.json`, `tsconfig.json` e `tests/tsconfig.json`, reutilizando ESLint Expo. Depende de T001. Aceite — lint, tipos e `npm test` executável no host com `node:test` para domínio e cliente simulado. A suíte SQLite nativa fica fora dessa lista.
- [x] T006 Criar `package.json`, `scripts/validate.mjs` e `.githooks/pre-commit` com instruções em `docs/desenvolvimento/validacao.md`. Depende de T002, T004 e T005. Aceite — `npm run validate` agrega lint, tipos, `npm test` na raiz e no backend e verificação documental, propagando falhas. O hook delega a esse comando. Um teste com sentinela em `backend/tests/real/` demonstra que nenhum desses caminhos executa ensaios reais ou consome quota.

- [x] T007 [P] Sondar cedo acesso e credenciais da conta, ambos os modelos, quota e suporte a resposta JSON estruturada e embeddings. Documentar procedimento em `docs/desenvolvimento/sondagem-gemini.md` e registrar resultados sanitizados em `docs/evidencias/sondagem-gemini.md`. Depende de T003 e usa cliente oficial ou requisições mínimas explícitas, sem depender do adaptador. Aceite — situação verificada ou bloqueio registrado por recurso, com dados sintéticos. Não bloqueia as fundações nem o fluxo simulado. Status desta execução — [sondagem e integração revalidadas com dados sintéticos](../../docs/evidencias/sondagem-gemini.md).

**Checkpoint** — Ambos os projetos têm comandos determinísticos, as credenciais estão protegidas e a validação inicial pode rodar sem Gemini.

## Fase 2 — Fundações compartilhadas

### Testes das fundações

- [x] T008 [P] Escrever testes de validação de domínio e dinheiro em `tests/unit/financeiro.test.ts` e `tests/unit/catalogo.test.ts`. Aceite — fixtures cobrem gratuidade explícita, zero ausente ou indevido, negativo, unidades, frações, seis casas, HALF_UP, total e produto intermediário acima de `Number.MAX_SAFE_INTEGER` com subtotal final ainda representável.
- [x] T009 [P] Escrever casos de integração de armazenamento em `tests/integration/sqlite-catalogo.test.ts` e `tests/integration/sqlite-orcamento.test.ts`. Preparar o executor nativo em `src/app/__testes-sqlite.tsx` e documentá-lo em `docs/desenvolvimento/validacao-sqlite.md`. Aceite — casos tratam migração repetida, serviço removido, snapshots preservados, rollback e confirmação idempotente. O executor de desenvolvimento chama os casos no runtime Expo com banco efêmero por execução, mostra resultado por caso e libera o banco. `npm run android` e `npm run ios` abrem o app de desenvolvimento para executar a rota. Bloquear a rota fora do desenvolvimento. A execução nativa após os repositórios fica nas tarefas de plataforma.
- [x] T010 [P] Preparar fixtures JSON válidas e inválidas em `tests/fixtures/interpretacoes-v1.json`. Aceite — cliente e servidor podem consumir exemplos comuns para enums, referências, evidências, limites e erros do contrato.

### Implementação das fundações

- [x] T011 Definir tipos e schemas de catálogo em `src/domain/orcamento/catalogo.ts` e as regras de quantidade em `src/domain/orcamento/quantidade.ts`. Depende de T008. Aceite — validar [Serviço.id, Serviço.nome, Serviço.descrição, Serviço.codigoUnidade, Serviço.aceitaFrações, Serviço.indicador de gratuidade, Serviço.preçoUnitárioCentavos e Unidade de cobrança.codigo](data-model.md#entidades-persistidas-no-sqlite) e normalizar decimal sem conversão de unidade.
- [x] T012 Calcular subtotais e totais em `src/domain/orcamento/financeiro.ts`. Depende de T008 e T011. Aceite — validar [Item de orçamento.quantidade, Item de orçamento.subtotalCentavos e Orçamento.totalCentavos](data-model.md#entidades-persistidas-no-sqlite). Produto e soma usam `BigInt`, com HALF_UP por linha e conversão apenas após validar limites.
- [x] T013 Criar migração SQLite versionada em `src/database/migrations.ts` e inicialização em `src/database/connection.ts`. Depende de T009 e T011. Aceite — tabelas de [Serviço, Orçamento, Item de orçamento e Service Snapshot](data-model.md#entidades-persistidas-no-sqlite) preservam vínculos de itens com o orçamento sem depender da permanência do catálogo.
- [x] T014 Implementar repositório do catálogo em `src/database/catalogo-repository.ts`. Depende de T011 e T013. Aceite — listar, incluir e editar dados válidos com SQL parametrizado e leitura consistente dos campos associados. Teste de catálogo cobre validação na fronteira de gravação.
- [x] T015 Encapsular captura imutável em `src/domain/orcamento/service-snapshot.ts`. Depende de T011 e T014. Aceite — copiar [Service Snapshot.identificador, Service Snapshot.nome, Service Snapshot.descrição, Service Snapshot.codigoUnidade, Service Snapshot.aceitaFrações, Service Snapshot.preçoUnitárioCentavos e Service Snapshot.indicação de gratuidade](data-model.md#entidades-persistidas-no-sqlite) juntos, a partir dos dados locais vigentes.
- [x] T016 [P] Implementar configuração, saúde e erros HTTP básicos em `backend/src/api/app.ts`, `backend/src/api/health.ts` e `backend/src/config/env.ts`. Depende de T003 e T004. Aceite — `GET /health` indica apenas disponibilidade do processo, não consulta Gemini nem expõe configuração. Variáveis obrigatórias são validadas no modo real.
- [x] T017 Definir porta do provedor em `backend/src/ia/provider.ts` e mock determinístico em `backend/src/ia/mock-provider.ts` e `backend/tests/fakes/gemini.ts`. Depende de T004 e T010. Aceite — o provedor reutilizável e o adaptador dos testes permitem configurar extração, vetores, erro, timeout e contagem de chamadas sem credenciais ou rede.

**Checkpoint** — Regras financeiras, catálogo e snapshots têm fundações locais. API de saúde e mock operam independentemente. Conferir limites de dinheiro antes de integrar as telas.

## Fase 3 — US1 (P1) — Gerar proposta a partir de texto

**Teste independente** — Com um catálogo sintético e um mock, pedir duas instalações a R$ 50,00 para um serviço cadastrado a R$ 100,00. Observar duas unidades a R$ 100,00 na proposta e total de R$ 200,00. Exercitar também unidade ausente, unidade incompatível e ocorrências repetidas.

### Testes da US1

- [x] T018 [P] [US1] Escrever testes do contrato REST e limites em `backend/tests/contract/interpretacoes.test.ts`. Depende de T010 e T016. Aceite — cobrir 200, 400, 413, 415, 422, 429, 500 (`ERRO_INTERNO`), 502, 503 e 504 com fixtures, sem chamadas reais. Injetar erro inesperado com marcadores sintéticos de segredo e dados pessoais, exigir envelope estável e ausência desses marcadores na mensagem.
- [x] T019 [P] [US1] Escrever testes de extração, evidência e privacidade em `backend/tests/unit/evidencias.test.ts` e `backend/tests/unit/privacidade.test.ts`. Depende de T010 e T017. Aceite — casos A/B/C, literais inconsistentes, intervalos de outra ocorrência, instruções manipulativas, referência falsa, descrição sensível e bloqueio antes do provedor. Capturar logs de sucesso, bloqueio e falha e verificar ausência de credenciais, dados pessoais e payloads.
- [x] T020 [P] [US1] Escrever testes de recuperação simulada em `backend/tests/unit/recuperacao.test.ts`. Depende de T017. Aceite — cosseno, empates, candidato único sem confiança, inexistência e proibição de associação lexical ou semântica com calibração desligada.
- [x] T021 [P] [US1] Preparar testes de geração na interface e ligação com o catálogo em `tests/integration/criacao-inteligente.test.ts`. Depende de T010 e T014. Aceite — catálogo vazio, atalho, retorno com atualização, quantidade ou unidade pendente, unidade assumida, preço local, repetições e referência desatualizada.

### Implementação da US1

- [x] T022 [US1] Validar entrada e saída com Zod em `backend/src/validation/interpretacoes.ts` e `src/services/interpretacoes-schema.ts`. Depende de T010 e T018. Aceite — [Ocorrência extraída.identificador, Ocorrência extraída.ordem, Ocorrência extraída.expressão solicitada, Ocorrência extraída.trecho e intervalos, Ocorrência extraída.quantidade, Ocorrência extraída.unidade e Ocorrência extraída.contexto](data-model.md#estruturas-transitórias) têm forma e estados inequívocos conforme contrato.
- [x] T023 [P] [US1] Minimizar conteúdo nos dois lados em `src/services/privacidade.ts` e `backend/src/validation/privacidade.ts`. Depende de T019. Aceite — aplicar [Solicitação.texto original, Solicitação.versão minimizada e Solicitação.mapa local de intervalos](data-model.md#estruturas-transitórias), impedir envio inconclusivo de texto ou descrições e omitir conteúdo sensível dos erros.
- [x] T024 [P] [US1] Criar Prompt Builder, papéis, exemplos Few-Shot e variante Zero-Shot em `backend/src/ia/prompt-builder.ts` e `backend/src/ia/structured-output.ts`. Depende de T019. Aceite — instruções, schema e dados separados, estados nulos explícitos, prompt versionado e ausência de ferramentas externas.
- [x] T025 [US1] Integrar Gemini em `backend/src/ia/gemini-provider.ts`, com modelos e Generation Config da pesquisa, prazos por operação, uma tentativa e erros sanitizados. Depende de T017 e T024. Aceite — mock do SDK verifica modelo, JSON estruturado, cancelamento e ausência de repetição. Integração real fica em tarefa separada.
- [x] T026 [US1] Validar evidências deterministicamente em `backend/src/validation/evidencias.ts` e `src/services/evidencias-originais.ts`. Depende de T019, T022 e T023. Aceite — reproduzir trechos, validar pertencimento à ocorrência e valor normalizado e remapear os intervalos ao texto original. Uma afirmação falsa rejeita integralmente a resposta. Estados legítimos mantêm a pendência.
- [x] T027 [US1] Preparar projeção mínima e cache de vetores e recuperar candidatos por cosseno em `backend/src/services/recuperacao.ts` e `backend/src/ia/embeddings.ts`. Depende de T020, T023 e T025. Aceite — vetores válidos e isolados por catálogo da chamada, referências restritas ao conjunto recebido e rankings simulados reproduzíveis.
- [x] T028 [US1] Classificar candidatos e aplicar o controle de calibração em `backend/src/services/correspondencias.ts`. Depende de T020 e T027. Aceite — [Correspondência semântica.identificador da ocorrência, Correspondência semântica.estado, Correspondência semântica.candidatos e Correspondência semântica.regra aplicada](data-model.md#estruturas-transitórias) seguem os limites aprendidos, com associação automática desativada por padrão.
- [x] T029 [US1] Encadear validação, extração, verificação e RAG no endpoint `POST /v1/orcamentos/interpretacoes` em `backend/src/api/interpretacoes.ts`, `backend/src/services/interpretar-orcamento.ts` e `backend/src/api/limites.ts`. Depende de T016, T018, T025, T026 e T028. Aceite — prazo global, limites por IP e concorrência, códigos do contrato e logs mínimos aprovados nos testes com fake. API retorna sugestões, sem preços ou escrita local.
- [x] T030 [US1] Expor o Mock Provider de T017 por `npm run dev:mock` em `backend/package.json`, `backend/src/dev/mock-server.ts` e `backend/src/dev/mock-fixtures.ts`. Depende de T017 e T029. Aceite — mesma API REST e validações do modo real, seleção de fixture por lista fechada na configuração local, cenários completos, pendentes, ambíguos, inválidos, timeout e indisponibilidade sem chave. Inicialização recusada em produção, sem seletor público e com modo simulado identificado no roteiro e na inicialização.
- [x] T031 [P] [US1] Preparar os 14 casos rotulados de ajuste em `backend/tests/fixtures/calibracao/ajuste.json`. Depende de T020. Aceite — distribuição da pesquisa, pedidos e ocorrências rotulados por classe.
- [x] T032 [P] [US1] Preparar os 16 casos independentes de aceitação em `backend/tests/fixtures/calibracao/aceitacao.json`. Depende de T020. Aceite — distribuição e rótulos conferidos, famílias separadas do ajuste e conjunto congelado antes do ensaio.
- [x] T033 [P] [US1] Criar rota de catálogo mínimo em `src/app/servicos.tsx` com formulário em `src/components/servicos/formulario-servico.tsx`. Depende de T014 e T021. Aceite — cadastrar e editar os campos essenciais, incluindo serviço gratuito, unidade e fracionamento, sem fluxos além do catálogo necessário.
- [x] T034 [US1] Ligar cliente REST e associação local em `src/services/interpretacoes-client.ts` e `src/domain/orcamento/associar-ocorrencias.ts`. Depende de T015, T021, T026 e T029. Aceite — associar referência inequívoca vigente, calcular com snapshot, sinalizar unidade assumida e modelar [Pendência.códigos e Proposta em revisão.itens, Proposta em revisão.totalParcialCentavos, Proposta em revisão.totalCentavos e Proposta em revisão.estadoConfirmacaoHumana](data-model.md#estruturas-transitórias). Referência local alterada fica pendente.
- [x] T035 [US1] Adicionar rota Expo Router em `src/app/orcamento-inteligente.tsx` e entrada em `src/components/orcamento/solicitacao.tsx`. Conectar entrada existente em `src/app/index.tsx`. Depende de T021, T033, T034 e T030. Aceite — formulário acessível, atalho e atualização do catálogo, ocorrências com evidências, pendências e total parcial visíveis com backend simulado.

**Checkpoint** — Geração, evidências e preços locais podem ser demonstrados com mock. Associação real permanece desligada até a aceitação independente, e um orçamento ainda precisa da confirmação da US2.

## Fase 4 — US2 (P1) — Revisar, corrigir e finalizar

**Teste independente** — Inserir uma proposta sintética, corrigir ou remover pendências, consolidar somente itens compatíveis e confirmar. Reabrir a persistência e comprovar que dados e valores confirmados não mudam quando o catálogo for alterado.

### Testes da US2

- [x] T036 [P] [US2] Escrever testes de revisão e consolidação em `tests/unit/revisao.test.ts` e `tests/unit/consolidacao.test.ts`. Depende de T012 e T015. Aceite — fixtures cobrem edição, troca, reinclusão, frações divergentes, limites, totais parciais e diferença de arredondamento após consolidar.
- [x] T037 [P] [US2] Escrever teste de revisão e confirmação com proposta injetada em `tests/integration/confirmacao.test.ts`. Depende de T009 e T015. Aceite — confirmação explícita, bloqueio vazio ou pendente, erro de gravação e repetição sem duplicação.

### Implementação da US2

- [x] T038 [US2] Implementar seleção manual, remoção, reinclusão e edição de quantidade e unidade em `src/domain/orcamento/revisao.ts`. Depende de T015, T034 e T036. Aceite — aplicar snapshot local e revalidar todos os códigos de pendência. Somente nova associação captura dados vigentes. Preço do catálogo não pode ser editado a partir da revisão.
- [x] T039 [US2] Implementar consolidação em `src/domain/orcamento/consolidacao.ts`. Depende de T012, T036 e T038. Aceite — exigir ID, unidade, preço e permissão de fracionamento iguais, sem pendências, preservar contexto e proveniência, respeitar limites e aplicar HALF_UP por linha.
- [x] T040 [P] [US2] Implementar repositório transacional em `src/database/orcamento-repository.ts`. Depende de T009, T013 e T037. Aceite — gravar [Orçamento.id, Orçamento.data da confirmação, Orçamento.totalCentavos, Item de orçamento.id, Item de orçamento.orcamentoId, Item de orçamento.ordem, Item de orçamento.quantidade, Item de orçamento.subtotalCentavos, Item de orçamento.indicação de unidade assumida, Item de orçamento.contexto, Item de orçamento.snapshot operacional e Item de orçamento.snapshots de origem](data-model.md#entidades-persistidas-no-sqlite). Falha reverte tudo e repetir o ID não duplica o orçamento.
- [x] T041 [US2] Implementar interface de revisão com evidências, candidatos, edição e consolidação em `src/components/orcamento/revisao.tsx` e `src/components/orcamento/item-revisavel.tsx`. Depende de T035, T038 e T039. Aceite — o usuário resolve pendências sem delegar a escolha ao modelo e vê subtotais, total recalculado e indicação textual da origem da unidade.
- [x] T042 [US2] Ligar confirmação humana e persistência em `src/domain/orcamento/finalizar.ts` e `src/app/orcamento-inteligente.tsx`. Depende de T037, T040 e T041. Aceite — revalidar proposta e exigir consentimento sobre os valores atuais. Impedir finalização inválida e manter proposta disponível em falha. Teste de confirmação passa.

**Checkpoint** — Orçamento válido é revisto, confirmado e salvo localmente, com seleção manual disponível e sem incorporar histórico, PDF ou compartilhamento.

## Fase 5 — US3 (P2) — Recuperar-se de falhas na geração

**Teste independente** — Injetar desconexão, 503, 504 e resposta inválida. O texto original permanece, uma nova tentativa exige ação explícita e nenhuma resposta antiga altera a proposta da tentativa atual.

### Testes da US3

- [x] T043 [P] [US3] Testar ciclo da tentativa e preservação do texto em `tests/integration/recuperacao-geracao.test.ts`. Depende de T021 e T034. Aceite — simular indisponibilidade, perda de conexão, prazo expirado, resposta inválida, HTTP 500, duplo acionamento e nova tentativa. Verificar igualdade integral do texto original após falha e ausência de conteúdo sensível na mensagem exibida.
- [x] T044 [P] [US3] Testar descarte e concorrência entre resultados em `tests/integration/descarte-proposta.test.ts`. Depende de T021 e T034. Aceite — cobrir cancelar saída, confirmar descarte e resposta antiga chegando após navegação ou após resultado mais recente.

### Implementação da US3

- [x] T045 [US3] Controlar tentativa ativa, carregamento, cancelamento e tempo limite em `src/hooks/use-geracao-orcamento.ts`. Depende de T034, T043 e T044. Aceite — implementar [Solicitação.identificador da tentativa ativa](data-model.md#estruturas-transitórias), bloquear duplicidade e ignorar retorno expirado, cancelado, substituído ou de tela encerrada.
- [x] T046 [P] [US3] Mapear erros e recuperação manual em `src/services/interpretacoes-erros.ts` e `src/components/orcamento/estado-geracao.tsx`. Depende de T043. Aceite — mensagens textuais em português e ação explícita de nova tentativa, diferenciando falha de rede, indisponibilidade, prazo e privacidade.
- [x] T047 [US3] Integrar proteção de saída e nova tentativa à rota em `src/app/orcamento-inteligente.tsx` e `src/hooks/use-descarte-proposta.ts`. Depende de T042 e T044, T045, T046. Aceite — manter texto ao cancelar a saída e descartá-lo ao confirmar. Nenhum rascunho entre sessões e testes das duas suítes aprovados.

**Checkpoint** — As três histórias passam com mocks, sem consumo de quota e sem risco de persistir uma tentativa com falha.

## Fase 6 — Validação transversal e evidências acadêmicas

- [x] T048 [P] Ensaiar o contrato real com ambos os modelos em `backend/tests/real/integracao-gemini.test.ts`, por `npm run test:real`. Registrar em `docs/evidencias/gemini.md`. Depende de T025 e T029. Aceite — extração JSON validada e embeddings reais com entrada sintética, resultados distintos da sondagem inicial e dos mocks. Se acesso ou quota bloquear, registrar pendência com causa.
- [x] T049 [P] Criar executor de calibração em `backend/scripts/calibrar.ts`. Depende de T028, T031 e T032. Aceite — ajustes usam somente o conjunto de ajuste, aceitação é separada, relatórios incluem erros e cobertura por classe, e configuração reprovada não habilita associação automática.
- [ ] T050 Executar ajuste e aceitação real e registrar em `docs/evidencias/calibracao.md` e `backend/src/config/calibracao.json`. Depende de T048 e T049. Aceite — habilitar somente com zero associações incorretas e pelo menos 80% de cobertura das ocorrências inequívocas no conjunto independente. Comparar extração Zero-Shot e Few-Shot. Registrar reprovação ou bloqueio e demonstrar escolha manual quando não houver aprovação. [Ensaio parcial de 13/12/2026](../../docs/evidencias/calibracao.md).
- [ ] T051 Executar ensaio real de latência e registrar protocolo, duração fria e aquecida, p95 e falhas em `docs/evidencias/latencia.md`. Depende de T029 e T048. Aceite — seguir tamanho de amostra e método do guia, usar a configuração prevista para a demonstração e reportar meta de 8 s aquecida, prazos observados e limitações. Ensaiar independentemente da suíte comum. [Ensaio parcial de 13/12/2026](../../docs/evidencias/latencia.md).
- [x] T052 [P] Revisar acessibilidade e consistência dos componentes em `src/components/orcamento/solicitacao.tsx`, `src/components/orcamento/revisao.tsx`, `src/components/orcamento/item-revisavel.tsx`, `src/components/orcamento/estado-geracao.tsx` e `src/components/servicos/formulario-servico.tsx`. Depende de T041 e T047. Aceite — labels, foco, anúncios, contraste, tamanho de toque, legibilidade a 200% e erros textuais conforme RF-019.
- [ ] T053 [P] Ensaiar cenários aplicáveis em Android com TalkBack e registrar em `docs/evidencias/android.md`. Depende de T009, T040, T047, T052 e T030. Aceite — evidência do dispositivo ou simulador, SQLite local, estado vazio, revisão, erros, acessibilidade e confirmação. Executar a suíte SQLite nativa de T009 e registrar se a API foi real ou simulada.
- [ ] T054 [P] Ensaiar cenários aplicáveis em iOS com VoiceOver e registrar em `docs/evidencias/ios.md`. Depende de T009, T040, T047, T052 e T030. Aceite — evidência do dispositivo ou simulador e paridade dos cenários críticos de Android, com modo de API identificado. Executar e registrar a suíte SQLite nativa de T009.
- [x] T055 [P] Consolidar decisões arquiteturais relevantes em `docs/adr/orcamento-inteligente.md` e evidências acadêmicas em `docs/evidencias/conceitos.md`. Depende de T002, T006, T029 e T042. Aceite — apresentar decisões e alternativas e rastrear SDD, GitHub Spec Kit, Skills, Context Engineering, Harness, hooks, Prompt Engineering, Prompt Chaining, Structured Output, Generation Config, RAG, embeddings, guardrails e Human-in-the-Loop. Distinguir resultados comprovados, planos e limitações.
- [x] T056 Executar `npm run validate` e ensaiar o fluxo simulado com `npm run dev:mock`. Consolidar em `docs/evidencias/aceite-funcional.md`. Depende de T006, T047, T052 e T030. Aceite — registrar lint, tipos, testes comuns, segurança e geração/revisão/confirmação com fixtures. Usar um ambiente de demonstração disponível para o ensaio. Ensaios Gemini, calibração e validação formal Android/iOS têm evidências próprias.
- [x] T057 [P] Avaliar MCP de documentação em leitura, sem dados do catálogo, em `docs/desenvolvimento/contexto.md`. Depende de T002. Aceite — registrar decisão e alternativa por documentação oficial. **Opcional.** A atividade não bloqueia o MVP nem T056.
- [x] T058 Preparar roteiro de apresentação de 16/12/2026 em `docs/evidencias/demonstracao.md`. Depende de T056. Aceite — roteiro com demonstração simulada identificada, resultados e limitações. Um ensaio real bloqueado ou uma plataforma indisponível aparece como pendente. O modo simulado não comprova integração real.

- [x] T059 Consolidar evidências operacionais em `docs/evidencias/aceite-operacional.md`. Depende do aceite funcional T056 e da disponibilidade de resultados ou bloqueios registrados para T048, T050, T051, T053 e T054. Aceite — status separado para integração, calibração, latência, Android e iOS, com referência à evidência de cada aprovação. Manter pendentes os casos não executados. A consolidação não é pré-requisito de T058.

**Checkpoint** — Resultado de validação documentado por requisito, exercício da confirmação humana e modo de demonstração identificado. Pendências externas são reportadas como pendências.

## Dependências e ordem de execução

- **Fases compartilhadas.** T001–T006 da Fase 1 liberam a Fase 2 e, depois, o início das histórias. T007 pode ocorrer em paralelo após T003 e não bloqueia as fundações nem o fluxo simulado. As tarefas de teste podem ser preparadas em paralelo dentro de cada fase, conforme seus pré-requisitos.
- **US1 (P1).** Gera proposta após as fundações. A integração depende da validação estrutural, evidência, privacidade e recuperação simulada. A geração com mock não depende de quota ou calibração real.
- **US2 (P1).** Testes e repositório aceitam proposta injetada. O fechamento integrado depende de T035 e salva somente após revisão e confirmação.
- **US3 (P2).** Testes e tratamento de erros podem ser trabalhados com cliente simulado. A integração final na rota depende de T042. O fechamento funcional exige as três histórias.
- **Externos.** T007 começa após T003, sem o adaptador. T048, T050 e T051 têm registros próprios. T053 e T054 validam as plataformas em paralelo. T059 consolida evidências ou bloqueios. Nenhum desses resultados é pré-requisito de T056 ou T058. A seleção manual fica disponível quando a calibração não é aprovada.
- **Caminho crítico funcional.** Configuração e fundações → pipeline REST T029 → modo simulado T030 e associação local T034 → tela T035 → revisão e confirmação T038–T042 → recuperação T043–T047 → acessibilidade de interface T052 → aceite simulado T056 → roteiro T058. O ramo financeiro T011–T015, o catálogo T033 e o repositório T040 convergem antes da confirmação. Sondagem T007, integração real T048, calibração T049–T050, latência T051 e plataformas T053–T054 seguem em trilhas operacionais separadas. T059 registra os resultados sem bloquear T058.

## Exemplos de execução paralela

| Incremento | Tarefas com arquivos distintos |
|---|---|
| Configuração | T002 a T005 depois de T001. T007 pode avançar logo após T003 |
| Fundações | T008 a T010 após a configuração |
| US1 | T018 a T021 para testes. T023 e T024 em suas fronteiras. T031 e T032 para conjuntos separados, com revisão posterior de independência. T033 pode avançar enquanto se implementa o pipeline. |
| US2 | T036 e T037 para testes. T040 pode avançar enquanto o domínio de revisão e consolidação é integrado. |
| US3 | T043 e T044 para testes. T046 pode avançar enquanto se implementa o controle de tentativa. |
| Validação | T048 e T049 para acesso e executor. T053 e T054 após acessibilidade. T055 consolida evidências em arquivos separados. |

## Estratégia de implementação incremental

1. **Até 12/12** — Completar fundações, mocks, catálogo e fixtures. Antecipar o ensaio de acesso Gemini assim que o adaptador estiver pronto.
2. **13 e 14/12** — Gerar proposta com mock, depois validar revisão e gravação, e fechar cancelamento e recuperação. A primeira demonstração de ponta a ponta exige confirmação humana e pelo menos uma recuperação de falha. Habilitar associação automática somente após aprovação independente.
3. **15/12** — Rodar validação integrada, acessibilidade, Android/iOS e ensaios reais conforme acesso. Preparar contingência simulada.
4. **16/12** — Apresentar as evidências obtidas e as limitações. O foco é orçamento inteligente com catálogo e persistência mínimos. Histórico completo, PDF, compartilhamento, dashboard, autenticação e infraestrutura adicional ficam fora desta entrega.

## Rastreabilidade de requisitos e aceite

| Cenário do guia | Requisitos | Critérios | Tarefas de implementação ou verificação |
|---|---|---|---|
| T01 — Entrada e catálogo | RF-001, RF-008, RF-010 | CS-010 | T011, T014, T021, T033, T035 |
| T02 — Resposta completa ou pendente | RF-002, RF-007, RF-011, RF-013 | CS-004, CS-006, CS-008 | T019, T022, T026, T029, T030, T034, T035 |
| T03 — Rejeição integral | RF-007, RF-017 | CS-004, CS-010 | T018, T019, T026, T029, T043, T046 |
| T04 — Associação e decisão humana | RF-002, RF-005, RF-006, RF-020 | CS-003, CS-010, CS-013 | T020, T028, T037, T038, T041, T042, T050 |
| T05 — Snapshot, preço e persistência | RF-003, RF-006, RF-012 | CS-001, CS-003, CS-007 | T009, T013, T015, T037, T040, T042 |
| T06 — Precisão e limites | RF-003, RF-004, RF-011, RF-018 | CS-002, CS-006, CS-011 | T008, T011, T012, T036, T038 |
| T07 — Consolidação | RF-004, RF-013, RF-014, RF-018 | CS-008, CS-011 | T036, T039, T041 |
| T08 — Privacidade, limites e logs | RF-007, RF-009, RF-017 | CS-004, CS-005 | T003, T018, T019, T023, T029 |
| T09 — Falha, concorrência e descarte | RF-007, RF-015, RF-016 | CS-004, CS-009 | T043, T044, T045, T046, T047 |
| T10 — Acessibilidade | RF-019 | CS-012 | T052, T053, T054 |
| T11 — Recuperação e aceitação | RF-002, RF-020 | CS-010, CS-013 | T020, T027, T028, T031, T032, T007, T048, T049, T050, T051 |

## Notas

- A constituição é verificada pelo escopo enxuto, stack mobile prevista, domínio determinístico, validação Zod, privacidade, revisão humana, automação de qualidade e evidências das fases do Spec Kit.
- Riscos externos são acesso e quota Gemini, latência em cache frio, disponibilidade de Android e iOS e janela acadêmica. Calibração reprovada mantém seleção manual. MCP e Skill adicional justificada são melhorias de desenvolvimento.
- Os resultados de implementação e ensaio exigem evidências próprias. Este documento descreve a execução futura.

- Execução de 12/12/2026. [Aceite funcional](../../docs/evidencias/aceite-funcional.md) e [aceite operacional](../../docs/evidencias/aceite-operacional.md) sustentam o status. T007 e T048 têm evidência do Gemini real. T050 ficou aberto após HTTP 429 interromper o ajuste, com associação automática desabilitada. T051 ficou aberto por amostra aquecida incompleta. T053 aguarda ambiente Android. T054 tem SQLite verificado no simulador, com roteiro formal e VoiceOver pendentes.

## Phase 7: Convergence

[Auditoria de 14/12](../../docs/evidencias/converge-final.md) · 55/62 incluindo as verificações abaixo. Usar as mesmas execuções das tarefas de origem.

- [ ] T060 Conferir o relatório de T050 contra os 16 casos independentes e registrar a decisão sobre associação em docs/evidencias/calibracao.md conforme RF-020 e CS-013 (partial)
- [ ] T061 Conferir anúncios de erro e início da revisão em T053/T054 e localizar os avisos da auditoria nativa em docs/evidencias/nativo-14a6920/acessibilidade.md conforme RF-019 e CS-012 (partial)
- [ ] T062 Conferir tamanho dos lotes, falhas e p95 aquecido de T051 contra a meta de 8 s em docs/evidencias/latencia.md conforme plan.md e quickstart.md (partial)

**15/12/2026 · T044/T047 · RF-016 · CS-009** — [Regressão de descarte](../../docs/evidencias/descarte-1.0.1/README.md) verificada em Expo Go no Android e iOS. Repetida com sucesso no [APK 1.0.1 do Pixel 8](../../docs/evidencias/apk-1.0.1/README.md), incluindo retorno ao painel e ausência de nova confirmação. Os aceites integrais continuam abertos.
