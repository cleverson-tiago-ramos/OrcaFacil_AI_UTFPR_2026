# OrçaFácil AI · Auditoria final de convergência

14/12/2026 · UTFPR · apresentação em 16/12 às 19h · base main d532e07

## Parecer executivo

**APROVADO COM RESSALVAS para entrega acadêmica com simulação identificada.** Os fluxos centrais têm demonstração reproduzível e registros de operação nos dois sistemas. A distribuição de um APK assinado, o aceite dos leitores de tela e a avaliação independente do provedor seguem abertos. Nenhum impede apresentar o aplicativo nos simuladores com dados sintéticos. Não apresentar a versão como homologada para produção.

| Contagem sem ponderação | Base original | Com verificações de convergência | Abertas agora |
|---|---|---|---|
| [001](../../specs/001-orcamento-inteligente/tasks.md) | 55/59 | 55/62 (88,71%) | 7 |
| [002](../../specs/002-gestao-orcamentos/tasks.md) | 44/47 | 44/49 (89,80%) | 5 |
| Total | 99/106 (93,40%) | 99/111 (89,19%) | 12 |

As cinco linhas novas verificam resultados das sete pendências originais. Não representam cinco funcionalidades nem exigem repetir ensaios já comprovados. Nenhum aceite foi promovido. Os cabeçalhos históricos dos planos de tarefas registram a contagem anterior.

## Método e decisões

Árvore inicialmente limpa. O histórico registra a configuração Spec Kit em 6da8f59, IA em 14a6920, correções nativas em d244b9c, documentação em 9af4362 e evidências em d532e07. A [skill local](../../.agents/skills/speckit-converge/SKILL.md) está versionada. O script de pré-requisitos confirmou a 002 ativa e os artefatos exigidos. A 001 foi revisada em paralelo documentalmente, sem trocar a feature ativa. Nenhuma extensão before/after configurada. A skill orientou o acréscimo das fases 7 e 8. A preparação da distribuição e os materiais acadêmicos são entregas adicionais solicitadas.

Foram confrontados os oito princípios da [Constituição](../../.specify/memory/constitution.md), [AGENTS](../../AGENTS.md), [contexto](../desenvolvimento/contexto.md), planos [001](../../specs/001-orcamento-inteligente/plan.md) e [002](../../specs/002-gestao-orcamentos/plan.md) e decisões [A](../adr/orcamento-inteligente.md) e [B](../adr/gestao-orcamentos.md). Oito decisões verificadas no código e nas evidências do escopo.

| Decisão | Verificação | Limite |
|---|---|---|
| A · SDK isolado | backend/src/index.ts e dev/mock-server.ts separam provedores | Credencial somente no real |
| A · Extração antes da busca | services/interpretar-orcamento.ts valida ocorrências | Falhas reais de extração |
| A · Cache local de vetores | services/recuperacao.ts e recuperacao.test.ts | Sem aceitação independente |
| A/B · Finanças locais | financeiro.ts e service-snapshot.ts compartilhados | Seleção humana obrigatória |
| B · SQLite incremental | migrations.ts, transacao.ts e migracao-v2.test.ts | Base sintética |
| B · Consultas locais | consultas-orcamento.ts, filtros.ts e painel.test.ts | Sem teste de escala comercial |
| B · Documento local | services/pdf e [paginação](002-paginacao.md) | Destino controla a cópia |
| B · Componentes e rotas | src/app, src/components, src/constants/theme.ts | Foco e fala incompletos |

## Matriz de rastreabilidade

A significa aprovado no escopo testado, P parcialmente aprovado, N pendente e B bloqueado. Os IDs usam prefixo da especificação e numeração local de RF, CS e T. US e AC seguem a ordem de histórias e cenários numerados nos textos originais. Um requisito pode ter implementação aprovada e critério transversal ainda parcial. Os testes indicados pelo nome usam o sufixo .test.ts nas pastas tests ou backend/tests.

### 001 · [Especificação](../../specs/001-orcamento-inteligente/spec.md) · [Roteiros](../../specs/001-orcamento-inteligente/quickstart.md)

US1 AC1–5 cobre extração, frações e ocorrências. US2 AC1–10 cobre revisão, troca, exclusão e consolidação. US3 AC1–6 cobre falhas, concorrência, saída e instruções hostis. Ver [aceite funcional](aceite-funcional.md), [operacional](aceite-operacional.md) e [contrato A/B/C](../../specs/001-orcamento-inteligente/contracts/orcamento-inteligente.md).

| RF | Estado | US · T | CS | Código e prova |
|---|---|---|---|---|
| 001 Texto útil | A | 1,3 · 034–035 | 010 | interpretacoes-client e criacao-inteligente |
| 002 Candidatos | P | 1 · 020–035,050 | 010,013 | correspondencias e recuperacao. Contrato e fallback verificados, avaliação real incompleta |
| 003 Snapshot | A | 2 · 015,038 | 001,007 | service-snapshot, revisao e sqlite-orcamento |
| 004 Centavos | A | 2 · 012,036 | 002 | financeiro verifica 400, 501 e 601 centavos |
| 005 Edição | A | 2 · 038–041 | 003,006 | item-revisavel, revisao e capturas de associação |
| 006 Confirmação | A | 2 · 040–042 | 003,007 | finalizar, orcamento-repository e confirmacao |
| 007 Rejeição | A | 1,3 · 022,026,046 | 004 | evidencias, recuperacao-geracao e erro nativo |
| 008 Catálogo vazio | A | 1 · 033–035 | 010 | orcamento-inteligente.tsx e criacao-inteligente |
| 009 Minimização | A | 1 · 023 | 005 | privacidade nos dois lados e testes de bloqueio |
| 010 Unidade | A | 1,2 · 011,014 | 006 | catalogo e sqlite-catalogo |
| 011 Frações | A | 2 · 034,038 | 006 | quantidade, revisao e evidencias |
| 012 Regra comum | A | 2 · 012,040 e 002/018–022 | 002,007 | financeiro, gestao-integrada e pdf |
| 013 Ocorrências | A | 1 · 024–026 | 008 | prompt-builder, evidencias e fluxo-simulado |
| 014 Consolidação | A | 2 · 039 | 008 | consolidacao e testes homônimos |
| 015 Tentativa ativa | A | 3 · 043–046 | 009 | tentativas e descarte-proposta |
| 016 Saída protegida | A | 3 · 044,047 | 009 | use-descarte-proposta e descarte-proposta |
| 017 Instruções hostis | A | 1,3 · 022–029 | 004,010 | interpretacoes, evidencias e schema estrito |
| 018 Gratuidade e limites | A | 2 · 011–012,036 | 011 | catalogo, financeiro e revisao |
| 019 Acessibilidade | P | todas · 052–054 | 012 | estado-geracao e revisao. Falta escuta |
| 020 Trava sem calibração | A | 1 · 028,050 | 013 | calibracao.ts exige aprovação, configuração false |

CS-001 a CS-011 aprovados no recorte automatizado e simulado, conforme a matriz. CS-012 parcial. CS-013 pendente de amostra independente. A trava de RF-020 funciona mesmo sem comprovar CS-013. T001–017 estabelecem ambiente, contrato e persistência. T048–059 registram experimentos, validações e suporte acadêmico, com exceções detalhadas abaixo.

### 002 · [Especificação](../../specs/002-gestao-orcamentos/spec.md) · [A–I](../../specs/002-gestao-orcamentos/quickstart.md)

US1 AC1–5 cobre manual. US2 AC1–3 cobre pesquisa e legado. US3 AC1–4 cobre documento e falha. US4 AC1–3 cobre indicadores e recentes. A [conferência por tarefa](002-aceite.md) inclui a preparação T001–015 e a integração T041–047.

| RF | Estado | US · T | CS | Código e prova |
|---|---|---|---|---|
| 001 Seleção | A | 1 · 016–021 | 001 | item-manual e manual |
| 002 Reutilização | A | 1 · 018–022 | 002 | financeiro e confirmacao-manual |
| 003 Revisão | A | 1 · 019–022 | 002 | use-confirmacao e [manual](002-manual.md) |
| 004 Persistência | A | 1 · 010–012,022 | 001,002 | transacao e gravacao-origem |
| 005 Histórico | A | 2 · 023–029 | 003,004 | consultas-orcamento e historico |
| 006 Legado | A | 2 · 005–012 | 003 | migrations e migracao-v2 |
| 007 Busca combinada | A | 2 · 023–028 | 004 | filtros e [histórico](002-historico.md) |
| 008 Indicadores | A | 4 · 037–040 | 003 | painel e [indicadores](002-painel.md) |
| 009 Navegação e erros | P | 1–4 · 014,029,040,044–045 | 006,007 | use-consulta e _layout.tsx. Falhas nativas incompletas |
| 010 PDF | P | 3 · 030–036 | 005 | documento, pdf e T035 aprovada. Reemissão por origem incompleta |
| 011 Compartilhamento | P | 3 · 031–036 | 005,007 | arquivo-pdf e emissão. Recuperação simulada |
| 012 Identidade e formatos | A | todas · 009,013,041–042 | 006 | theme, financeiro e [interface](002-interface.md) |
| 013 Acessibilidade | P | todas · 044–045 | 006 | linha-orcamento e acoes-pdf. Retorno sem prova |
| 014 Local sem IA | P | todas · 043–045 | 001,007 | SQLite e PDF locais. Falta sessão autônoma completa |

CS-002 e CS-004 aprovados. CS-001, 003, 005, 006 e 007 parciais no conjunto das plataformas. Faltam partida offline integral, equivalência de reemissão nas duas origens, testes completos de falha e escuta. A matriz soma 27 RF aprovados e 7 parciais, sem RF inteiramente pendente ou bloqueado. Dos 20 CS, 13 aprovados, 6 parciais e 1 pendente.

## Matriz dos conceitos acadêmicos

[PowerPoint editável em seis slides](conceitos-apresentacao.pptx). Caminhos relativos à raiz. Referências a dados Gemini remetem a docs/evidencias.

| Conceito | Arquivo | Aplicação | Evidência | Limitação |
|---|---|---|---|---|
|Spec-Driven Development|specs/001-orcamento-inteligente/spec.md|Regras precedem as tarefas e os testes.|RF-004 → financeiro.test.ts|Aceite nativo parcial.|
|GitHub Spec Kit|.specify/scripts/bash/check-prerequisites.sh|Verifica artefatos das fases.|JSON confirmou a 002 ativa.|Não comprova execução histórica de cada comando.|
|Context Engineering|docs/desenvolvimento/contexto.md|Seleciona contratos, dados e guias por atividade.|Mapa consultado na auditoria.|Sem métrica de ganho.|
|Harness Engineering|package.json|Reúne lint, tipos e testes com mocks.|npm run validate passou.|Não mede o provedor.|
|AGENTS.md|AGENTS.md|Define fronteiras, SDK e validação.|Chave restrita ao backend.|Orientação depende de adesão.|
|Agent Skills|.agents/skills/speckit-converge/SKILL.md|Classifica lacunas e acrescenta tarefas.|Fases 7 e 8 acrescentadas.|Sem extensão de hooks configurada.|
|Git Hooks|.githooks/pre-commit|Executa a validação antes do commit.|Executável e core.hooksPath ativo.|Cada clone exige configuração.|
|Testes automatizados|tests/unit/financeiro.test.ts|Verificam centavos, limites e frações.|39 mobile e 17 backend.|Não substituem escuta.|
|Prompt Engineering|backend/src/ia/prompt-builder.ts|Regras v2 preservam ocorrências e literais.|ensaio.test.ts|Falhas reais registradas.|
|Role Prompting|backend/src/ia/prompt-builder.ts|Define o papel de extrator em pt-BR.|systemInstruction no provedor.|Não garante conformidade.|
|Zero-Shot|backend/src/ia/prompt-builder.ts|Controle sem exemplos.|gemini-v2/zero.json|Um caso de ajuste rejeitado.|
|Few-Shot|backend/src/ia/prompt-builder.ts|Inclui exemplos de extração.|calibracao.md, caso 2 válido.|Sem superioridade demonstrada.|
|Prompt Builder|backend/src/ia/prompt-builder.ts|montarPrompt separa instrução e pedido.|ensaio.test.ts compara estratégias.|Vinculado ao schema v2.|
|Prompt Chaining|backend/src/services/interpretar-orcamento.ts|Não implementado. Há uma extração seguida de validação e busca.|Uma chamada a extrair no fluxo.|Sem segunda geração.|
|Structured Output|backend/src/ia/structured-output.ts|Delimita a estrutura JSON da extração.|gemini-provider.test.ts|JSON válido pode conter erro factual.|
|Generation Config|backend/src/ia/gemini-provider.ts|JSON, 4.096 tokens, um candidato e pensamento mínimo.|Teste do SDK com dublê.|Sem garantia de latência.|
|Embeddings|backend/src/ia/embeddings.ts|Separa consulta e documento em 768 dimensões.|Dois vetores no caso 2.|Amostra real pequena.|
|Similaridade de cosseno|backend/src/services/recuperacao.ts|Ordena candidatos por similaridade. Nome exato recebe 1.|recuperacao.test.ts|Escore não é probabilidade.|
|Recuperação e RAG|backend/src/services/interpretar-orcamento.ts|Recupera referências para revisão após extrair.|Caso 2 com escore 0,798966.|Sem geração aumentada posterior.|
|Guardrails|backend/src/validation/evidencias.ts|Confere literais, intervalos e ocorrências.|evidencias.test.ts|Pode rejeitar uma extração.|
|Human-in-the-Loop|src/components/orcamento/confirmacao.tsx|Exige revisão e confirmação do total.|i-revisaoax.png e i-salvo.png|Escuta ainda pendente.|
|Segurança e privacidade|src/services/interpretacoes-client.ts|Minimiza dados e omite preços do catálogo enviado.|privacidade.test.ts|Filtro não garante anonimato.|
|Validação com Zod|backend/src/validation/interpretacoes.ts|Valida entrada e resposta da API.|interpretacoes.test.ts|Exige checagem semântica adicional.|

## Resultados e segurança

- Em 14/12, Node 24.24.0 e npm 11.21.3. `npm run validate` passou em lint, tipagem estrita e 56 testes, 39 do app e 17 do backend. `npx expo-doctor` passou em 20/20. `git diff --check` limpo. Os dois lockfiles foram preservados. A instalação limpa está documentada no [README](../../README.md). Não houve nova instalação do aplicativo nem repetição de ensaios nativos.
- Os 12 destinos HTTPS distintos do README responderam 200 seguindo redirecionamentos. Os dois diagramas Mermaid foram revisados como texto, sem renderização no GitHub. O primeiro representa o caminho do provedor real. O segundo descreve o processo. As seis capturas locais são PNG. As versões de ferramentas de auditoria foram instaladas somente em diretório temporário, sem dependências novas no repositório.
- Não encontrei chave Gemini ou chave privada pelos padrões de chave Google, atribuição longa a GEMINI_API_KEY e cabeçalhos PEM em arquivos rastreados e diffs dos 18 commits alcançáveis. A busca é heurística. Apenas backend/.env.example está versionado como arquivo de ambiente. git check-ignore confirmou backend/.env e .env.production. Não publicar arquivos de credenciais nem colocar segredos em EXPO_PUBLIC.
- backend/src/config/env.ts exige chave no real e rejeita mock em produção. O cliente envia texto minimizado e referências sem preços. O servidor valida entrada, evidência literal e resposta. O cliente reconfere referências e preserva texto em erro. A confirmação usa transação e snapshots, sem preço da IA. BigInt usa escala de seis casas e soma 500000 antes da divisão por 1000000 por linha positiva. Duas linhas de 0,5 × R$ 10,01 somam R$ 10,02.
- [Android e iOS](nativo-14a6920/README.md) têm confirmação de R$ 847,50, painel de R$ 1.695,00, recebimento local e PDF de 40 itens em quatro páginas. O modo avião Android usou Metro por ADB. A [exportação Hermes](nativo-14a6920/validacao.txt) anterior não é um APK. Os relatórios datados de fases anteriores, inclusive contagens menores de testes, são históricos.

## Pendências e riscos

| Achado parcial | Prioridade | Evidência e decisão |
|---|---|---|
| F1 · 001 T050/T060 | Alta experimental | [Calibração](calibracao.md) v2 iniciou 5/14, completou 1 e mediu 0/16 na aceitação. Exigir zero erros e cobertura ≥80%. Manter seleção manual. |
| F2 · 001 T051/T062 | Média experimental | [Latência](latencia.md) v2 teve 5/10 sucessos aquecidos e 2/8 frios, de 20 previstos por lote. p95 dos sucessos de 2.218 e 3.699 ms. Cinco expirações no aquecido, duas e quatro HTTP 503 no frio. Meta de 8 s sem comprovação. |
| F3 · 001 T053/T054/T061 | Alta operacional | [Escuta](nativo-14a6920/acessibilidade.md) humana pendente no Pixel. Sem iPhone físico para VoiceOver. Inspector gráfico sem controle assistivo. Sete avisos gearshape.fill e um texto potencialmente inacessível a investigar. |
| F4 · 002 T044/T045/T048 | Alta operacional | [Retornos](nativo-14a6920/retorno-ios.txt) com hasFocus=false apesar de alvos acionáveis. Confirmar posição do leitor após detalhe e seletor. |
| F5 · 002 T044/T045/T049 | Alta operacional | Completar A–I com partida sem rede, recuperação do cache e reemissão por origem. T047 depende dos dois aceites e permanece aberta. |

Nenhuma chamada real ao Gemini nesta auditoria. O único par exploratório de ajuste não permite concluir que Few-Shot supera Zero-Shot. Manter resultados anteriores separados por versão. Não há impedimento crítico identificado para o recorte demonstrado. O aceite integral permanece condicionado aos critérios originais.

## Distribuição Android

**Configuração local preparada. Distribuição ainda não verificada.** Faltavam pacote e perfil. O [app.json](../../app.json) usa o identificador proposto br.com.cleversonramos.orcafacilai, versão 1.0.0, reconhecido por expo config com SDK 58. Confirmar a identidade antes da primeira assinatura. O [eas.json](../../eas.json) foi lido pelo esquema @expo/eas-json 28.3.1 com perfil preview, distribuição interna e buildType apk. Sem projectId local, autenticação ou assinatura verificadas. A CLI global eas está ausente. Usar npx conforme AGENTS. Nenhum projeto remoto foi criado.

Para o aparelho físico, expor exclusivamente o mock com dados sintéticos por HTTPS com certificado confiável e acesso restrito à rede de demonstração. Encaminhar ao mock na porta 3000 via proxy da rede controlada, limitar no firewall o acesso direto à porta e encerrar após a apresentação. Confirmar o marcador SIMULADO no terminal e testar /health no próprio aparelho. O endpoint de saúde sozinho não distingue o provedor. Não expor o backend real sem controle de acesso. O endereço do mock não foi provisionado. Em src/services/endereco-api.ts, 10.0.2.2 é do emulador e 127.0.0.1 é local. Um APK sem a URL adequada pode demonstrar os fluxos manuais, mas não se deve contar com a interpretação no aparelho. A URL é incorporada ao bundle e mudanças exigem novo build.

Comandos preparados para execução apenas após autorização. Conferir conta, projeto e eventual variável já existente. Reutilizar o projeto correto em vez de criar um duplicado. Definir URL_MOCK_HTTPS no terminal com a origem segura sem caminho. Se a variável já existir, conferir ou atualizar no painel em lugar de criar novamente.

```sh
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest init
npx eas-cli@latest project:info
npx eas-cli@latest env:list --environment preview
```

```sh
(
  set -eu
  case "${URL_MOCK_HTTPS:-}" in https://?*) ;; *) exit 1 ;; esac
  curl -fsS "${URL_MOCK_HTTPS%/}/health"
  npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_API_URL --value "${URL_MOCK_HTTPS%/}" --visibility plaintext
)
```

Após conferir a URL e o vínculo, revisar as mudanças de configuração, preservar a chave de assinatura e executar em etapas.

```sh
npm run validate && npx expo-doctor && git diff --check
npx eas-cli@latest build --platform android --profile preview
```

Baixar o artefato assinado como OrcaFacil-v1.0.0.apk. Usar aparelho de teste limpo, verificar o serial e não sobrescrever instalações. Conferir abertura a frio sem Metro, fluxo manual offline, reinício, PDF e, com rede, mock. Registrar versão, hash e resultado antes de publicar.

```sh
adb devices
adb -s "${SERIAL_TESTE:?}" install OrcaFacil-v1.0.0.apk
shasum -a 256 OrcaFacil-v1.0.0.apk
```

Referências de configuração do Expo para [APK](https://docs.expo.dev/build-reference/apk/), [perfis EAS](https://docs.expo.dev/build/eas-json/) e [variáveis](https://docs.expo.dev/eas/environment-variables/usage/).

## Tag e release v1.0.0

Sugestão de commit · `chore: consolida auditoria acadêmica e prepara perfil APK interno`

Somente após autorização, com commit final revisado e publicado em main, APK testado correspondente ao mesmo código, gh instalado e autenticado. A CLI gh não estava presente. Verificar se a tag está livre também no remoto. Não mover uma tag existente. Manter o APK fora da árvore Git. Definir APK como caminho absoluto do arquivo verificado. Usar notas públicas sem URL privada ou credenciais. O último comando publica e requer autorização de publicação.

```sh
(
  set -eu
  test -z "$(git status --porcelain)"
  test "$(git branch --show-current)" = main
  test "$(git rev-parse HEAD)" = "$(git ls-remote origin refs/heads/main | cut -f1)"
  test -f "${APK:?}"
  gh auth status
  tags=$(git ls-remote origin refs/tags/v1.0.0)
  test -z "$tags"
  git tag -a v1.0.0 -m "OrçaFácil AI UTFPR 2026 — versão acadêmica"
  git push origin refs/tags/v1.0.0
  gh release create v1.0.0 "$APK" --verify-tag --draft --title "OrçaFácil AI v1.0.0" --notes "Versão acadêmica. IA demonstrada com servidor simulado. Associação automática desativada. Aceite de acessibilidade parcial."
)
```

```sh
gh release edit v1.0.0 --draft=false
```

## Demonstração recomendada

1. Identificar a simulação e abrir uma base isolada com três serviços. Mostrar o [processo de especificação](../../README.md) e as fronteiras do backend.
2. Sem depender da IA, montar 2,5 × 25 + 3 × 45 + 10 × 65. Cancelar uma vez, revisar R$ 847,50 e confirmar. Reabrir pelo histórico e buscar instalacao.
3. Gerar o PDF, mostrar o seletor sem enviar a terceiros e abrir o [exemplo longo](002/multipagina-ios.pdf).
4. Com o mock, usar o [pedido integrado](002-demonstracao.md). Mostrar a pendência sem preço, selecionar serviços e confirmar. Conferir duas origens e R$ 1.695,00. Reajustar um preço sintético e reabrir o snapshot anterior.
5. Explicar com os slides quais chamadas seriam reais, por que a seleção é humana e quais metas ainda estão abertas. Se falhar a rede, usar capturas datadas e identificar o que foi gravado anteriormente.
