# Tarefas da gestão de orçamentos

[Aceite nativo de 14/12/2026](../../docs/evidencias/nativo-14a6920/README.md) · [Retorno e rolagem no XCTest](../../docs/evidencias/nativo-14a6920/retorno-ios.txt) · [Critérios e limites](../../docs/evidencias/nativo-14a6920/acessibilidade.md) · 44 de 47 concluídas. T035 comprovada nos dois sistemas. T044 e T045 parciais. Faltam escuta no Pixel e cobertura operacional completa. O VoiceOver físico está indisponível. T047 depende de ambas.

[Especificação](spec.md) · [Plano](plan.md) · [Pesquisa](research.md) · [Modelo](data-model.md) · [Contratos](contracts/interfaces.md) · [Roteiro A–I](quickstart.md)

[Auditoria de 13/12/2026](../../docs/evidencias/002-aceite.md)

## Convenções de execução

Caminhos relativos à raiz do repositório. Cada linha lista os pré-requisitos diretos, RF e CS. A ordem numérica sugere leitura. O grafo explícito governa a execução. Marcação [P] indica oportunidade em arquivos distintos após as dependências. Não editar um arquivo simultaneamente em duas frentes.

Antes de mudar código, ler AGENTS.md, a constituição e a documentação do SDK 58 indicada no plano. Executar testes de comportamento primeiro e registrar a falha esperada para funcionalidade ausente. Preservar os testes da 001. Conectar cada suíte nova ao executor comum. Nos testes portáveis T005 e T006, executar diretamente os cenários com o auxiliar T004 até o registro comum em T015. A falha esperada nos testes novos é evidência de preparação, não de implementação. Registrar por tarefa comandos, ambiente, resultado e links em docs/evidencias/002-aceite.md ou no arquivo específico citado. Consolidar registros paralelos em série. Usar npm run validate antes de concluir e manter aberta qualquer validação sem evidência. Usar apenas fixtures sintéticas e mock local, sem Gemini.

## Fase 1 — Preparação · P1

Registrar a base antes de qualquer instalação. Saída esperada em T004.

- [x] T001 Registrar em `docs/evidencias/002-ambiente.md` o Git inicial, Node 24, lockfiles, resultado de npm run validate, versões do SDK, disponibilidade de Android, iOS, leitores e destino local. Identificar limitações sem aprovar ensaios ausentes. Dependências — nenhuma. Rastreio — RF-014, CS-007.
- [x] T002 [P] Declarar expo-file-system diretamente via `npx expo install expo-file-system`. Conferir compatibilidade SDK 58 e revisar apenas alterações necessárias em `package.json` e `package-lock.json`. Não atualizar outras bibliotecas deliberadamente. Dependências — T001. Rastreio — RF-010, RF-011, CS-005.
- [x] T003 [P] Congelar em `tests/fixtures/orcamentos-v1.sql` uma base sintética fiel à migração antiga, com catálogo, R$ 847,50, datas mistas, itens repetidos e origens consolidadas. Documentar valores esperados sem gerar a fixture pela migração nova. Dependências — T001. Rastreio — RF-004, RF-006, CS-003.
- [x] T004 Preparar `tests/helpers/gestao-db.ts` e o registro das suítes em `tests/unit/gestao.test.ts`. Isolar arquivos por teste e provar abertura, leitura v1, fechamento e limpeza com a ponte host existente. Reservar o registro dos cenários portáveis para T015. Dependências — T002, T003. Rastreio — RF-004, RF-014, CS-003, CS-007.

## Fase 2 — Fundações compartilhadas · P1

Pré-requisito de todas as histórias. A saída T015 exige banco e contratos compartilhados validados no host.

- [x] T005 [P] Escrever em `tests/integration/migracao-v2.test.ts` os casos A de banco vazio, v1, v2 e versão futura, comparação campo a campo, falha antes do commit e tentativa de inserir órfão. Provar que a base anterior sobrevive. Dependências — T004. Rastreio — RF-004, RF-006, CS-003, CS-007.
- [x] T006 [P] Escrever em `tests/integration/gravacao-origem.test.ts` os contratos de aceite, origem obrigatória, ID repetido, colisão divergente, erro no segundo item, repetição após rollback e confirmações independentes iguais. Dependências — T004. Rastreio — RF-003, RF-004, RF-006, CS-002, CS-003.
- [x] T007 [P] Definir em `docs/evidencias/002-interface.md` a matriz de referência das telas atuais, controles, temas, contraste, leitor, foco, 200%, teclado e retorno. Registrar condição inicial, separando ausência de dispositivo de falha. Dependências — T004. Rastreio — RF-012, RF-013, CS-006.
- [x] T008 [P] Adaptar `src/database/tipos.ts`, `src/database/connection.ts` e `tests/helpers/sqlite-host.ts` para transação privada no mesmo arquivo, FK verificadas antes de BEGIN, rollback e fechamento. Provar isolamento, bloqueio de órfão e nova tentativa. Seguir o modelo de migração. Dependências — T005, T006. Rastreio — RF-004, RF-006, CS-003, CS-007.
- [x] T009 [P] Consolidar os seis tokens do plano, tema escuro, tipografia, espaçamentos e contraste em `src/constants/theme.ts` e `src/components/themed-text.tsx`. Registrar medições por par de cores na matriz. Dependências — T007. Rastreio — RF-012, RF-013, CS-006.
- [x] T010 Implementar em `src/database/migrations.ts` a sequência 0 → 1 → 2, incremento sobre v1, índice, validações e versão final por último. Aprovar T005 sem reconstruir o legado. Aplicar [Orcamento.id, Orcamento.confirmado_em, Orcamento.total_centavos, Orcamento.origem](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T008. Rastreio — RF-004, RF-006, CS-003, CS-007.
- [x] T011 Tipar origem obrigatória e validar conversões SQLite e snapshots em `src/database/orcamento-schema.ts`, reaproveitando `src/domain/orcamento/catalogo.ts`. Rejeitar booleanos e origens inválidos. Aplicar [Servico.id, Servico.nome, Servico.descricao, Servico.codigoUnidade, Servico.aceitaFracoes, Servico.gratuito, Servico.precoCentavos, Orcamento.id, Orcamento.confirmado_em, Orcamento.total_centavos, Orcamento.origem, Item.orcamento_id, Item.id, Item.ordem, Item.quantidade, Item.subtotal_centavos, Item.unidade_assumida, Item.contexto, Item.origens, Snapshot.servico_id, Snapshot.nome, Snapshot.descricao, Snapshot.unidade, Snapshot.aceita_fracoes, Snapshot.gratuito, Snapshot.preco_centavos](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T010. Rastreio — RF-002, RF-004, RF-006, CS-002, CS-003.
- [x] T012 Ajustar `src/database/orcamento-repository.ts` e os chamadores em `src/app/orcamento-inteligente.tsx` e `tests/integration/confirmacao.test.ts`, `tests/integration/aceite-tres-servicos.ts` e `tests/integration/sqlite-orcamento.test.ts` para persistir na mesma transação e passar origem explícita. Adaptar fixtures antigas sem remover asserções. Aprovar T006 e a integração simulada da 001, mantendo o contrato REST e a seleção manual enquanto faltar calibração. Aplicar [Orcamento.id, Orcamento.confirmado_em, Orcamento.total_centavos, Orcamento.origem, Item.orcamento_id, Item.id, Item.ordem, Item.quantidade, Item.subtotal_centavos, Item.unidade_assumida, Item.contexto, Item.origens](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T011. Rastreio — RF-004, RF-006, CS-002, CS-003, CS-007.
- [x] T013 [P] Evoluir `src/components/orcamento/controles.tsx` e `src/components/ui/estado-consulta.tsx` com Lucide, campos, ações, carregamento, vazio, erro recuperável e alvos acessíveis. Manter compatibilidade dos usos atuais. Dependências — T009. Rastreio — RF-009, RF-012, RF-013, CS-006.
- [x] T014 [P] Definir em `src/app/_layout.tsx` títulos, retorno nativo, áreas seguras e foco padrão na pilha existente. Vincular novas rotas ao criar seus arquivos, sem rotas fictícias ou cabeçalhos duplicados. Dependências — T009. Rastreio — RF-009, RF-013, CS-006.
- [x] T015 Ligar os casos portáveis A e a parte transacional de D em `src/app/__testes-sqlite.tsx` somente em desenvolvimento e atualizar `tests/unit/gestao.test.ts`. Validar host, tipos e suíte 001. Documentar a execução nativa futura em banco isolado. Dependências — T012, T013, T014. Rastreio — RF-004, RF-006, RF-014, CS-003, CS-007.

## Fase 3 — US1 · Orçamento manual · P1

Teste independente B–D. Com catálogo sintético e rede desligada, revisar e reabrir um único orçamento manual de R$ 847,50.

- [x] T016 [P] [US1] Escrever em `tests/unit/manual.test.ts` casos de quantidade inicial, inclusões repetidas, remoção, frações, HALF_UP, gratuidade, limites, reajuste, exclusão e reinclusão segundo B–D. Dependências — T015. Rastreio — RF-001, RF-002, RF-003, CS-001, CS-002.
- [x] T017 [P] [US1] Cobrir em `tests/unit/confirmacao-manual.test.ts` diálogo cancelado, repetição, bloqueio concorrente, falha seguida de edição e reabertura com três snapshots. Exigir zero chamadas ao provedor. Dependências — T015. Rastreio — RF-003, RF-004, RF-006, CS-001, CS-002, CS-007.
- [x] T018 [P] [US1] Criar `src/domain/orcamento/item-manual.ts` com o contrato iniciarItemManual, sem fabricar ocorrência de IA. Delegar seleção e validação à revisão existente. Aprovar T016. Aplicar [Item.orcamento_id, Item.id, Item.ordem, Item.quantidade, Item.subtotal_centavos, Item.unidade_assumida, Item.contexto, Item.origens, Snapshot.servico_id, Snapshot.nome, Snapshot.descricao, Snapshot.unidade, Snapshot.aceita_fracoes, Snapshot.gratuito, Snapshot.preco_centavos](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T016. Rastreio — RF-001, RF-002, CS-001, CS-002.
- [x] T019 [P] [US1] Extrair de `src/app/orcamento-inteligente.tsx` para `src/hooks/use-confirmacao.ts` o diálogo e controle de tentativas. Aplicar prepararConfirmacao após aceite, manter ID e instante na repetição e invalidar após edição. Preservar origem inteligente e aprovar T017. Aplicar [Orcamento.id, Orcamento.confirmado_em, Orcamento.total_centavos, Orcamento.origem](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T017. Rastreio — RF-003, RF-004, RF-006, CS-001, CS-002.
- [x] T020 [US1] Reutilizar `src/components/orcamento/revisao.tsx` e `src/components/orcamento/item-revisavel.tsx` com seleção vigente, quantidade editável, remoção, parcial e pendências. Separar unidade fixa manual de sugestões, consolidação e correção de unidade inteligentes. Garantir a indicação da unidade do catálogo e impedir sua troca avulsa no manual. Dependências — T018, T019. Rastreio — RF-001, RF-002, RF-003, RF-013, CS-001, CS-002, CS-006.
- [x] T021 [US1] Integrar `src/app/orcamento/manual.tsx` e retorno de `src/app/servicos.tsx` com catálogo vazio, múltiplos itens, rodapé seguro, proteção de saída, erro recuperável e confirmação única. Permitir validar a rota diretamente antes do painel. Dependências — T020. Rastreio — RF-001, RF-003, RF-004, RF-009, RF-014, CS-001, CS-007.
- [x] T022 [US1] Executar B–D no host, conferir persistência de R$ 847,50 e duas linhas de R$ 5,01 em `docs/evidencias/002-manual.md`. Distinguir simulação do diálogo de interação nativa. Dependências — T021. Rastreio — RF-001, RF-002, RF-003, RF-004, CS-001, CS-002.

## Fase 4 — US2 · Histórico e detalhe · P1

Teste independente E com registros injetados das duas origens, sem depender da tela manual. A integração final liga as duas criações ao detalhe.

- [x] T023 [P] [US2] Definir em `tests/unit/filtros.test.ts` busca literal, acentos, espaços, identificador parcial, datas isoladas, virada de dia, intervalo invertido e filtros combinados. Dependências — T015. Rastreio — RF-005, RF-007, CS-004.
- [x] T024 [P] [US2] Escrever em `tests/unit/historico.test.ts` casos SQLite com duplicatas, empate UTC, horários com e sem milissegundos, nomes históricos, detalhe ausente, inválido e completo. Medir leituras na massa de 100 confirmações. Dependências — T015. Rastreio — RF-005, RF-006, RF-007, CS-003, CS-004.
- [x] T025 [US2] Normalizar texto, termo vazio e limites civis locais em `src/services/orcamentos/filtros.ts`. Rejeitar datas inválidas antes da leitura. Aprovar T023. Dependências — T023. Rastreio — RF-007, CS-004.
- [x] T026 [US2] Implementar listarHistorico e obterDetalhe em `src/database/consultas-orcamento.ts` conforme o modelo. Vincular parâmetros, normalizar instantes, evitar consultas por linha e não buscar preço atual. Aprovar T024. Aplicar [Orcamento.id, Orcamento.confirmado_em, Orcamento.total_centavos, Orcamento.origem, Item.orcamento_id, Item.id, Item.ordem, Item.quantidade, Item.subtotal_centavos, Item.unidade_assumida, Item.contexto, Item.origens, Snapshot.servico_id, Snapshot.nome, Snapshot.descricao, Snapshot.unidade, Snapshot.aceita_fracoes, Snapshot.gratuito, Snapshot.preco_centavos](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T024, T025. Rastreio — RF-005, RF-006, RF-007, CS-003, CS-004.
- [x] T027 [P] [US2] Criar `src/components/orcamentos/linha-orcamento.tsx` e `src/app/orcamento/historico.tsx` com lista virtualizada, filtros, limpar, estados distintos e descarte de respostas antigas. Preservar posição, consulta e foco ao voltar. Dependências — T026. Rastreio — RF-005, RF-007, RF-009, RF-013, CS-004, CS-006.
- [x] T028 [P] [US2] Criar `src/app/orcamento/[id].tsx` com parâmetro validado, identificação completa, origem, datas locais, itens ordenados, valores salvos, ausência e retorno seguro. Sem edição de confirmados. Dependências — T026. Rastreio — RF-005, RF-006, RF-009, RF-013, CS-003, CS-006.
- [x] T029 [US2] Ligar as rotas em `src/app/_layout.tsx`, `src/app/orcamento/manual.tsx` e `src/app/orcamento-inteligente.tsx`. Oferecer detalhe após sucesso sem reativar a revisão. Registrar a porção automatizada de E em `docs/evidencias/002-historico.md`. Dependências — T021, T027, T028. Rastreio — RF-004, RF-005, RF-007, RF-009, CS-001, CS-003, CS-004.

## Fase 5 — US3 · PDF e compartilhamento · P1

Teste independente G–H a partir de um detalhe sintético. Antecipar a composição e o ensaio de paginação antes da integração de rota.

- [x] T030 [P] [US3] Definir em `tests/unit/pdf.test.ts` projeção permitida, acentos, HTML hostil literal, dados privados excluídos, valores grandes, limites de página e total único. Dependências — T015. Rastreio — RF-010, RF-011, RF-012, CS-005.
- [x] T031 [P] [US3] Criar dublês em `tests/unit/arquivo-pdf.test.ts` para cache ausente, geração inválida, visualizador ausente, seletor indisponível, cancelamento, troca de ID e retorno tardio. Não presumir entrega. Dependências — T015. Rastreio — RF-010, RF-011, RF-014, CS-005, CS-007.
- [x] T032 [P] [US3] Projetar campos confirmados e compor HTML UTF-8 em `src/services/pdf/documento.ts`. Escapar todo texto externo, aplicar formatação brasileira, CSS local, blocos A4 numerados, títulos repetidos e total junto ao último item. Aprovar T030. Dependências — T030. Rastreio — RF-010, RF-011, RF-012, CS-005.
- [x] T033 [P] [US3] Encapsular File.canPreview, File.preview e Expo Sharing em `src/services/pdf/arquivo.ts`. Validar disponibilidade, URI e tipo, manter retorno neutro e distinguir falha de cancelamento quando possível. Dependências — T031. Rastreio — RF-011, RF-014, CS-005, CS-007.
- [x] T034 [US3] Implementar em `src/services/pdf/emissao.ts` Expo Print 595 × 842, cache associado ao ID, regeneração, reemissão e proteção contra respostas obsoletas. Injetar a leitura de detalhe. Aprovar T031. Preparar prova sintética isolada no executor de desenvolvimento `src/app/__testes-sqlite.tsx` sem afetar a abertura normal. Dependências — T032, T033. Rastreio — RF-010, RF-011, RF-014, CS-005, CS-007.
- [x] T035 [US3] Usar a prova de emissão isolada de T034. Registrar em `docs/evidencias/002-paginacao.md` arquivos sintéticos com uma e várias páginas nas duas plataformas. Conferir dimensões, margens, títulos, quebras e última linha. Se faltar ambiente, registrar bloqueio e manter pendente. Dependências — T034. Rastreio — RF-010, RF-012, CS-005.
- [x] T036 [US3] Acoplar emissão, abertura e compartilhamento por ações distintas em `src/app/orcamento/[id].tsx`. Tratar espera, falha, repetição e retorno de foco. Impedir envio de arquivo anterior. Conferir G–H com dublês. Dependências — T029, T034. Rastreio — RF-010, RF-011, RF-013, RF-014, CS-005, CS-006, CS-007.

## Fase 6 — US4 · Dashboard · P2

Teste independente F com massa local. Validar indicadores, recentes e quatro atalhos com as rotas disponíveis.

- [x] T037 [P] [US4] Escrever `tests/unit/painel.test.ts` para zero, gratuitos, duas origens, seis registros, reemissão, estouro e catálogo alterado. Medir duas leituras com 100 confirmações. Dependências — T015. Rastreio — RF-008, CS-003, CS-007.
- [x] T038 [P] [US4] Preparar `src/components/orcamentos/indicadores.tsx` com valor orçado, duas contagens, estado de limite e layout responsivo. Distinguir indisponibilidade de zero. Dependências — T015. Rastreio — RF-008, RF-009, RF-012, CS-003, CS-006.
- [x] T039 [US4] Implementar lerPainel em `src/database/consultas-orcamento.ts` a partir dos cabeçalhos completos ordenados e contagem do catálogo. Reutilizar total do domínio, limitar só recentes e aprovar T037. Aplicar [Orcamento.id, Orcamento.confirmado_em, Orcamento.total_centavos, Orcamento.origem](data-model.md#persistência-no-arquivo-orcafacildb). Dependências — T026, T037. Rastreio — RF-008, CS-003, CS-007.
- [x] T040 [US4] Integrar em `src/app/index.tsx` marca, indicadores, quatro atalhos em um toque e cinco recentes com a linha compartilhada. Atualizar no foco, inclusive ao alterar serviço. Registrar a porção automatizada de F em `docs/evidencias/002-painel.md`. Dependências — T029, T038, T039. Rastreio — RF-008, RF-009, RF-012, RF-013, CS-003, CS-006.

## Fase 7 — Acabamento, regressão e aceite · P1/P2

Integrar todas as histórias. A validação comum independe da disponibilidade dos dispositivos. O aceite final exige ambas as plataformas.

- [x] T041 [P] Refinar `src/app/servicos.tsx` e `src/components/servicos/formulario-servico.tsx` com controles, tema e mensagens comuns. Preservar preços, frações, validações e retorno ao orçamento. Dependências — T022, T029. Rastreio — RF-012, RF-013, RF-014, CS-006, CS-007.
- [x] T042 [P] Refinar `src/app/orcamento-inteligente.tsx` e `src/components/orcamento/solicitacao.tsx`. Preservar evidências, recolhimento, pendências, rodapé, descarte, tentativas e validação humana. Dependências — T022, T029. Rastreio — RF-003, RF-012, RF-013, RF-014, CS-006, CS-007.
- [x] T043 Executar `npm run validate`, `git diff --check` e regressão I de integração no host com mock local. Registrar em `docs/evidencias/002-regressao.md` lint, tipos, contagens, origem inteligente após correção, guardrails da 001 e ausência de chamadas externas. Dependências — T036, T040, T041, T042. Rastreio — RF-006, RF-012, RF-013, RF-014, CS-003, CS-006, CS-007.
- [ ] T044 [P] Executar A–I no Android com TalkBack e registrar em `docs/evidencias/002-android.md` dispositivo, FK, confirmação real na tela, PDF recebido, falhas e matriz de acessibilidade. Separar offline de mock. Dependências — T043. Rastreio — RF-001, RF-002, RF-003, RF-004, RF-005, RF-006, RF-007, RF-008, RF-009, RF-010, RF-011, RF-012, RF-013, RF-014, CS-001, CS-002, CS-003, CS-004, CS-005, CS-006, CS-007.
- [ ] T045 [P] Executar A–I no iOS com VoiceOver e registrar em `docs/evidencias/002-ios.md` dispositivo, FK, confirmação real na tela, PDF recebido, falhas e matriz de acessibilidade. Separar offline de mock. Dependências — T043. Rastreio — RF-001, RF-002, RF-003, RF-004, RF-005, RF-006, RF-007, RF-008, RF-009, RF-010, RF-011, RF-012, RF-013, RF-014, CS-001, CS-002, CS-003, CS-004, CS-005, CS-006, CS-007.
- [x] T046 [P] Documentar em `docs/adr/gestao-orcamentos.md` decisões efetivas, alternativas, privacidade e limites. Preparar `docs/evidencias/002-demonstracao.md` com roteiro acadêmico, dados sintéticos, origem dos valores e distinção entre IA simulada e funções locais. Dependências — T043. Rastreio — RF-002, RF-004, RF-010, RF-011, RF-014, CS-001, CS-003, CS-005, CS-007.
- [ ] T047 Consolidar `docs/evidencias/002-aceite.md` com matriz RF/CS, evidências nativas, desvios e pendências da 001 separados. Repetir validação e diff após ajustes. Encaminhar para Converge apenas com resultados verificáveis. Dependências — T035, T044, T045, T046. Rastreio — RF-009, RF-012, RF-013, RF-014, CS-001, CS-002, CS-003, CS-004, CS-005, CS-006, CS-007.

## Dependências e estratégia incremental

- Preparação → fundações → US1, US2, US3 e US4. T015 libera as quatro trilhas. A primeira demonstração local é US1 com leitura após reinício. O MVP acadêmico exige as quatro histórias e a regressão.
- US1 pode executar T016 e T017 juntas, depois T018 e T019. US2 pode iniciar T023 e T024 em paralelo com US1 e usar dados injetados. T029 só integra o detalhe depois da rota manual.
- US3 começa com T030 e T031 em paralelo. T035 antecipa o risco de impressão assim que T034 estiver pronta. Uma plataforma indisponível não bloqueia T036, mas impede T047. A rota de prova usa somente dados sintéticos em desenvolvimento.
- US4 pode adiantar T037 e T038. T039 aguarda T026 pelo arquivo comum. T040 exige o detalhe integrado. T041 e T042 trabalham em telas diferentes. T044 e T045 usam ambientes distintos, sem compartilhar banco ou arquivos de evidência.
- Para 16/12/2026, priorizar T001–T015 e a prova de PDF. Fechar as integrações T029, T036 e T040 antes da regressão. Reservar a última janela aos dispositivos e à consolidação. Com equipe reduzida, executar as frentes em sequência respeitando o grafo. Não dispensar acessibilidade, integridade ou conferência real do arquivo para cumprir a data.

## Critério de encerramento

Rastrear separadamente resultados automatizados, inspeções humanas e limitações de ambiente. A aprovação documental dos checklists não conclui tarefas. A calibração, latência e ensaios formais pendentes da 001 não são aprovados pela regressão simulada da 002.

## Phase 8: Convergence

[Auditoria de 14/12](../../docs/evidencias/converge-final.md) · 44/49 incluindo as verificações abaixo. Incorporar os resultados a T044/T045 antes de T047.

- [ ] T048 Registrar o alvo efetivo do leitor após fechar detalhe e compartilhamento em ambas as plataformas e corrigir desvios reproduzíveis em linha-orcamento.tsx ou acoes-pdf.tsx conforme RF-013 e CS-006 (partial)
- [ ] T049 Conferir abertura autônoma offline, reemissão em outra data por origem e recuperação após perda do PDF temporário no iOS, registrando tentativas e IDs em docs/evidencias/002-ios.md conforme RF-010, RF-011, RF-014 e CS-001/003/005/007 (partial)

**15/12/2026 · T021/T044/T045 · RF-003 e RF-009 · CS-002** — [Regressão de descarte](../../docs/evidencias/descarte-1.0.1/README.md) verificada em Expo Go no Android e iOS. Repetida com sucesso no [APK 1.0.1 do Pixel 8](../../docs/evidencias/apk-1.0.1/README.md), incluindo retorno ao painel e ausência de nova confirmação. Os aceites integrais continuam abertos.
