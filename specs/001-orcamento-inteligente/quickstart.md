# Guia de validação — Orçamento Inteligente

Este roteiro será executável após a implementação. Os comandos do backend, scripts de validação, mocks e variáveis abaixo pertencem ao desenho. A inspeção desta etapa constatou dependências mobile instaladas e o diretório `backend/` vazio.

## Preparação

1. Usar Node 24, npm, Android e iOS compatíveis com o Expo SDK 58. Na implementação, conferir o manifesto e os lockfiles antes de instalar. Na raiz e em `backend/`, usar `npm ci` quando ambos os lockfiles estiverem disponíveis.
2. Criar `backend/.env` somente depois de verificar que está ignorado. Partir do futuro `backend/.env.example`. Usar `GEMINI_API_KEY`, `GEMINI_GENERATION_MODEL`, `GEMINI_EMBEDDING_MODEL` e `PORT` no backend. A chave real é exclusiva do ensaio real e do backend.
3. Configurar a URL acessível do backend em `EXPO_PUBLIC_API_URL`. Em dispositivo físico usar endereço alcançável na rede de ensaio ou HTTPS. Em emuladores, validar o endereço do host e as políticas de tráfego da plataforma.
4. Carregar fixtures sintéticas de serviços locais. Incluir pintura interna e externa, instalação de tomada, serviços com frações permitidas e proibidas, e preço de R$ 10,01 para casos de meio centavo.

## Comandos previstos

| Local | Comando | Evidência |
|---|---|---|
| Raiz | `npm run lint`, `npm run typecheck`, `npm test` | ESLint, TypeScript strict e testes do domínio e cliente. |
| Backend | `npm run lint`, `npm run typecheck`, `npm test` | Validação dos schemas, rotas e adaptador Gemini falso. Nenhum crédito de API deve ser consumido. |
| Raiz | `npm run validate` | Lint, tipos e suítes comuns da raiz e do backend, sem quota. O hook chama o mesmo comando. |
| Backend | `npm run test:real` | Ensaio explícito, com chave local, habilitação real e dados sintéticos. Exclusivo de `backend/tests/real/`. |
| Backend | `npm run dev:mock` | Mesmo contrato REST, fixture por configuração local de lista fechada, sem chave Gemini. Modo identificado e indisponível em produção. |
| Backend | `npm run dev` | API local com Gemini quando configurado. |
| Raiz | `npm run android` e `npm run ios` | Abrir e validar no simulador ou dispositivo compatível. Se necessário, iniciar com `npm start` para dispositivo físico. |

A raiz usa `node:test` para domínio e cliente simulado. O backend usa lista explícita de suítes comuns em `npm test`. Testes de `backend/tests/real/` ficam fora de `npm test`, `npm run validate` e do Git Hook. Uma sentinela testa essa exclusão.

### SQLite no runtime nativo

Iniciar o app de desenvolvimento com `npm run android` e `npm run ios`. Em cada ambiente, abrir a rota de desenvolvimento `/__testes-sqlite`, executar a suíte com banco efêmero, conferir resultado por caso e registrar plataforma, ambiente e evidência. Cobrir migração repetida, inclusão e leitura, exclusão de catálogo com snapshot preservado, rollback e repetição de confirmação. A rota deve ficar inacessível fora de desenvolvimento. Essa execução é separada da suíte host.

### Sondagem, ensaios e apresentação

Sondar os dois modelos logo após proteger as credenciais de ambiente, por operação mínima sintética, sem depender do adaptador. Registrar acesso, quota e suporte a saída estruturada e embeddings, sem expor a chave. Posteriormente, o ensaio real verifica o adaptador completo e a latência na configuração de demonstração. A sondagem não substitui esses ensaios.

Usar `npm run dev:mock` com fixture local de resposta completa, pendência, ambiguidade, resposta inválida, timeout ou indisponibilidade. Identificar o modo simulado durante a apresentação. O roteiro pode ser preparado após o ensaio funcional com mock, com integração real, calibração, latência e ambientes indisponíveis registrados separadamente como pendentes.

## Cenários e rastreabilidade

Todos os casos abaixo são previstos. Usar mocks, fixtures independentes, relógio controlado e dados sintéticos nos testes automatizados. Revisão de links, contrato e consistência textual nesta etapa não equivale aos testes de produto.

| Caso | Requisitos e critérios | Evidência esperada |
|---|---|---|
| T01 — Entrada e catálogo | RF-001, RF-008, RF-010, CS-010 | Texto vazio não inicia chamada. Catálogo vazio abre opção de cadastro mínimo, sem chamada. Voltar após cadastrar um serviço atualiza a seleção. Cobrir catálogo e corpo acima dos limites. |
| T02 — Resposta completa ou com pendências | RF-002, RF-007, RF-011, RF-013, CS-004, CS-006, CS-008 | Usar quantidade e unidade explícitas com evidência válida, ocorrência sustentada com quantidade ausente, unidade ausente com e sem condição de aplicação, e unidade explícita incompatível. Distinguir unidade assumida da explícita na revisão. |
| T03 — Rejeição integral | RF-007, RF-017, CS-004, CS-010 | Com mock, separar JSON malformado dos casos com mistura de ocorrências. Cobrir ausências estruturais, tipo incompatível, referência falsa, intervalo inválido, trecho fabricado, duplicação de intervalo, quantidade ou unidade de outra ocorrência e instrução de manipulação. Para a mistura de registros válidos e inválidos, descartar todos. Preservar o texto e disponibilizar tentativa manual. |
| T04 — Associação e decisão humana | RF-002, RF-005, RF-006, RF-020, CS-003, CS-010, CS-013 | Exibir candidatos ambíguos ou inexistência sem atribuir preço. Corrigir, remover ou escolher serviço. Com calibração reprovada, nenhuma associação automática, inclusive com nome exato. Sem revisão ou com pendências, bloquear confirmação. |
| T05 — Snapshot, preço e persistência | RF-003, RF-006, RF-012, CS-001, CS-003, CS-007 | Ignorar preço do pedido. Alterar ou excluir serviço sem mudar snapshot. Substituir ou reincluir com dados vigentes. Confirmar em transação, reabrir e verificar estabilidade. Simular falha e confirmação repetida sem gravação parcial ou duplicada. Conferir o contrato de valores que orçamento manual, histórico e PDF usarão em suas próprias entregas. |
| T06 — Precisão e limites | RF-003, RF-004, RF-011, RF-018, CS-002, CS-006, CS-011 | Testar quantidade inteira e fracionária permitida e proibida. R$ 10,01 × 0,4/0,5/0,6 produz R$ 4,00/R$ 5,01/R$ 6,01. Distinguir zero gratuito de preço nulo, negativo e zero não habilitado. Cobrir limites exatos e primeiro valor acima, sétima casa fracionária significativa, estouro de produto após arredondamento e soma fora da faixa, sem perder estado anterior. |
| T07 — Consolidação | RF-004, RF-013, RF-014, RF-018, CS-008, CS-011 | Preservar duas ocorrências e contextos. Rejeitar divergências de ID, unidade, preço ou permissão de fracionamento, mesmo com quantidades inteiras, além de itens pendentes ou soma fora da faixa. Consolidar duas linhas de 0,5 a R$ 10,01 com snapshots compatíveis e exibir total de R$ 10,01, ante R$ 10,02. |
| T08 — Privacidade, limites e logs | RF-007, RF-009, RF-017, CS-004, CS-005 | Omitir contato dispensável detectado. Bloquear conteúdo inconclusivo no pedido e nas descrições em ambas as fronteiras, inclusive antes de embeddings. Confirmar ausência de chamada, mensagem de revisão e ausência de texto, chaves e descrições nos logs. Diferenciar limite local 429 de quota do provedor 503. Em erro inesperado, conferir 500 `ERRO_INTERNO` sanitizado usando marcadores sintéticos de segredo e de dados pessoais. |
| T09 — Falha, concorrência e descarte | RF-007, RF-015, RF-016, CS-004, CS-009 | Simular indisponibilidade, perda de conexão e timeout. Preservar texto, oferecer edição e retentativa explícita. Bloquear duplo acionamento, cancelar ou concluir descarte, entregar resposta tardia e conferir que ela não altera tela encerrada nem substitui resultado posterior. |
| T10 — Acessibilidade | RF-019, CS-012 | No Android e iOS, conferir labels, foco, anúncios com leitor de tela, contraste, medidas de toque, texto a 200% e mensagens que independam de cor. Usar inspeção de componentes e validação manual assistida. |
| T11 — Recuperação e aceitação | RF-002, RF-020, CS-010, CS-013 | Usar rankings sintéticos com empates, candidato único insuficiente e referências ausentes. Registrar zero associações incorretas e cobertura no conjunto independente real; reprovação mantém seleção manual. |

## Ensaio integrado com Gemini

- Confirmar acesso a `gemini-3.5-flash-lite` e `gemini-embedding-2`, schema aceito e ausência de repetição automática. Usar um orçamento pequeno de chamadas, com dados sintéticos.
- Rodar o conjunto rotulado de [calibração](research.md#3-recuperação-e-calibração). Registrar precisão, cobertura e falhas. Usar a mesma rede estável, catálogo de ensaio e conjunto de pedidos para pelo menos 20 medições com cache aquecido e, separadamente, 20 com cache frio. Documentar tamanho e composição do catálogo, rede e timeouts; calcular p95 pelo percentil empírico de posição arredondada para cima e reportar falhas separadamente. A meta de até 8 s refere-se ao p95 aquecido. Se o critério não for atingido, confirmar o funcionamento da escolha manual.
- Executar em Android e iOS um pedido inequívoco, um ambíguo, um com serviço ausente e um com falha de rede. Confirmar que nenhum cenário gera orçamento final antes da intervenção humana.
- Registrar versão dos modelos, versão da aplicação, dispositivos, resultado dos testes e limitações observadas. O roteiro simulado é o recurso de contingência para a apresentação de 16/12/2026.

## Evidências operacionais pendentes

- [ ] Disponibilidade de ambos os modelos na conta do projeto e quota observada.
- [ ] Calibração executada, com parâmetros, cobertura e erros registrados.
- [ ] Latência medida com cache frio e aquecido.
- [ ] Execução dos cenários em Android e em iOS.
- [ ] Testes de comportamento implementados e executados com registros de resultado.
