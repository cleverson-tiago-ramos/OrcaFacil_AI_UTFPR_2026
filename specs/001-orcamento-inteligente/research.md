# Pesquisa e decisões técnicas

## 1. Aplicativo local e API isolada

**Decisão.** Reusar as dependências mobile e os módulos existentes, com SQLite e uma API Express 5 pequena em Node 24. Usar SQL parametrizado, migrações via `PRAGMA user_version` e transação exclusiva para confirmação. Usar `node:test` e o TypeScript instalado para módulos puros, com um comando dedicado e independente da inicialização do Expo. Prever `@google/genai` 3.9.0 como candidata, confirmando o pacote publicado e o suporte no runtime antes de fixar o lockfile do backend. A lista instalada consta do [plano](plan.md).

**Justificativa.** A persistência local evita enviar dados financeiros e permite concluir a revisão após a geração mesmo com a conexão interrompida. O backend concentra credencial, validação e integração. Tipos separados evitam dependência do backend no bundle mobile.

**Alternativas consideradas.** ORM e banco remoto adicionariam migrações, serviços e operação. Um pacote compartilhado de schemas reduziria a duplicação, mas traria configuração de monorepo para uma única API. Por ora, usar fixtures compartilhadas para conferir os dois parsers.

Fontes. [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/), [Express 5](https://expressjs.com/en/5x/starter/installing/), [SDK Gemini](https://aistudio.google.com/docs/libraries) e [release 3.9.0](https://github.com/googleapis/js-genai/releases/tag/v3.9.0).

## 2. Extração e configuração Gemini

**Decisão.** Usar `gemini-3.5-flash-lite` com `generateContent`, identificador fixo configurável no backend. Definir `systemInstruction`, um candidato, `thinkingLevel: MINIMAL`, temperatura padrão do modelo inicialmente e até 4.096 tokens de saída. Solicitar `application/json` com `responseJsonSchema`, campos obrigatórios e valores nulos explícitos. Validar com Zod estrito e verificações de evidência. Truncamento, bloqueio ou ausência de campos obrigatórios encerra a tentativa como resposta inválida.

**Justificativa.** O Role Prompting define o papel de extrator. O Prompt Builder organiza regras de Prompt Engineering, pedido e esquema. Usar Few-Shot na demonstração, com exemplos sintéticos de quantidades ausentes, frações, repetição e instruções impróprias. Comparar com o mesmo prompt em Zero-Shot na avaliação e registrar diferenças. Prompt Chaining encadeia extração, validação, consulta vetorial e classificação em código. O encadeamento usa resultados de cada etapa e mantém a decisão de catálogo e o Human-in-the-Loop sob controle da aplicação.

**Alternativas consideradas.** Um segundo modelo para escolher candidatos adiciona latência e superfície de erro. LangChain oferece recursos de orquestração, porém o SDK oficial e funções TypeScript são suficientes para o pipeline linear e facilitam inspecionar prompts e resultados durante a apresentação.

Fontes. [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite), [saída estruturada](https://aistudio.google.com/docs/structured-output), [níveis de raciocínio](https://aistudio.google.com/docs/thinking) e [configuração do SDK](https://googleapis.github.io/js-genai/release_docs/interfaces/types.GenerateContentConfig.html).

## 3. Recuperação e calibração

**Decisão.** Usar `gemini-embedding-2` com 768 dimensões e a mesma versão e dimensão para consultas e referências. Indexar em memória nome e descrição minimizados como um documento por serviço. Usar prefixos de tarefa para consulta e documento segundo a documentação do modelo, com conteúdo separado para cada vetor. Agrupar chamadas quando o SDK preservar essa separação, validar contagem, dimensão, elementos finitos e norma positiva. Fazer busca exata por cosseno no conjunto restrito à solicitação. Cache LRU em memória de até 1.000 vetores de serviço, com TTL de 30 min e chave por hash do conteúdo minimizado, modelo, dimensão e versão da formatação. Não armazenar vetores de consultas. Retornar até três candidatos.

**Critério inicial.** A busca lexical por nome normalizado e a semântica propõem candidatos. Nomes repetidos ou margem insuficiente são ambíguos. Calibrar piso de relevância, limiar de aceitação e margem entre os dois primeiros candidatos. Abaixo do piso, classificar como inexistente. Um candidato único também deve atingir o limiar. Se a calibração não for aprovada, desabilitar qualquer associação automática, inclusive a lexical, e manter os candidatos disponíveis para seleção manual.

**Calibração.** Usar pelo menos 30 solicitações sintéticas rotuladas em pt-BR. Categorias abaixo representam a categoria principal do caso. Rotular cada ocorrência separadamente, incluindo referências corretas, ambiguidades e inexistência, e congelar o conjunto de aceitação antes do ajuste.

| Categoria | Ajuste | Aceitação |
|---|---:|---:|
| Correspondências inequívocas | 2 | 3 |
| Serviços semanticamente semelhantes | 2 | 2 |
| Correspondências ambíguas | 2 | 2 |
| Serviços inexistentes | 2 | 2 |
| Sinônimos | 2 | 3 |
| Erros de digitação | 2 | 2 |
| Solicitações com múltiplas ocorrências | 2 | 2 |
| **Total mínimo** | **14** | **16** |

Separar exemplos e famílias para evitar vazamento. Ajustar parâmetros somente nos 14 casos de ajuste. No conjunto independente, exigir **zero** associações automáticas incorretas e cobertura mínima de **80%** das ocorrências rotuladas como inequívocas. Cobertura é a razão entre associações automáticas corretas e o total de ocorrências inequívocas. Associar um serviço a uma ocorrência ambígua ou inexistente conta como erro. Registrar número e taxa por classe, escores, parâmetros e versão, incluindo ocorrências não associadas. Recalibrar após mudanças no modelo ou preparação dos textos, usando conjunto independente para nova aceitação. O resultado é evidência acadêmica limitada ao conjunto utilizado.

**Alternativas consideradas.** Busca lexical isolada serve como referência barata, mas perde paráfrases. Banco vetorial é desnecessário para 100 serviços. Inserir o catálogo integral no prompt de extração aumenta o volume enviado e mistura interpretação e associação.

Fonte. [Embeddings do Gemini](https://aistudio.google.com/docs/embeddings).

## 4. Limites, integridade e privacidade

**Decisão.** Aplicar um prazo global de 12 s no backend, com até 5 s para extração e até 7 s para recuperação, sempre respeitando o tempo restante. O mobile aborta após 14 s e invalida a tentativa. Descartar respostas canceladas, atrasadas, substituídas ou de tela encerrada. Limitar o SDK a uma tentativa HTTP por chamada e desabilitar continuação automática quando aplicável. Interrupção no aplicativo ou SDK não comprova cancelamento no provedor. Mapear falhas de maneira uniforme pelo contrato. Aplicar a [matriz A/B/C](contracts/orcamento-inteligente.md#classificação-e-evidência-verificável). Validar estrutura com Zod e evidência por fatias, normalização determinística e vínculo com a ocorrência. Ausência ou ambiguidade podem ser pendências explícitas em ocorrências sustentadas. Uma afirmação sem evidência, ainda que na presença de um campo de evidência, invalida a resposta inteira.

**Justificativa.** Guardrails combinam instruções, verificação de evidência, ausência de ferramentas, validação de dados, privilégios mínimos e confirmação humana. A filtragem de dados pessoais em texto livre tem cobertura limitada. Detectar padrões comuns de dados dispensáveis no pedido e nas descrições antes do envio, preservar o original localmente e bloquear chamadas se o resultado for inconclusivo. O backend repete a verificação antes do Gemini. O procedimento pode falhar em identificar nomes e endereços livres, formatos atípicos e dados ocultos em descrições. Classificar a verificação como inconclusiva quando um trecho for sinalizado como possível dado pessoal sem delimitação confiável ou quando remover o trecho puder alterar serviço, quantidade, unidade ou contexto necessário. Por exemplo, remover um e-mail delimitado claramente fora do pedido é possível, mas um trecho marcado que mistura endereço e medida sem separação confiável exige revisão. Não tratar a filtragem como garantia de anonimização. Usar somente dados sintéticos em testes reais e demonstração. O ambiente acadêmico deve evitar catálogo com descrições pessoais e exposição pública desnecessária da API.

**Alternativas consideradas.** Retentativas automáticas contrariam a regra da feature. Filtro apenas no prompt não substitui validação nem minimização antes do envio.

Fontes. [Opções HTTP](https://googleapis.github.io/js-genai/release_docs/interfaces/types.HttpOptions.html), [retentativas do SDK](https://googleapis.github.io/js-genai/release_docs/interfaces/types.HttpRetryOptions.html), [preços e tratamento de dados Gemini](https://ai.google.dev/gemini-api/docs/pricing).

## 5. Quantidades, snapshots e demonstração

**Decisão.** Preservar quantidades como texto decimal canônico, operar sobre mantissas inteiras com `BigInt` e gravar valores em centavos inteiros. Aplicar os limites explícitos do modelo antes de serializar ou persistir, inclusive nas operações intermediárias de domínio. Preço zero exige gratuidade explícita. A consolidação preserva a permissão de frações e exige compatibilidade dos snapshots. O item retém o Service Snapshot da associação e, na consolidação, conserva os snapshots de origem e o contexto. Ver [modelo de dados](data-model.md).

**Justificativa.** A representação evita erros em meio centavo sem biblioteca decimal adicional e mantém dados confirmados independentes do catálogo. O adaptador Gemini injetável permite ensaiar o mesmo fluxo em condições repetíveis e testar a rede real em separado.

**Alternativas consideradas.** `number` com arredondamento após produto binário não garante HALF_UP decimal. Armazenar apenas vínculo para o serviço perderia os dados de orçamentos anteriores. Uma biblioteca decimal pode ser reconsiderada se o domínio financeiro crescer.

## 6. Decisões de revisão após auditoria

A matriz A/B/C e a validação de evidência impedem que uma resposta estruturalmente válida transfira autoridade à IA. O bloqueio por privacidade inconclusiva protege dados sem exigir infraestrutura adicional. Token local por tentativa isola respostas atrasadas. Os limites financeiros e a compatibilidade de snapshots dão previsibilidade ao cálculo. Registrar a justificativa e o resultado de revisão junto destes documentos. MCP permanece opcional.

## Pendências operacionais

Confirmar disponibilidade dos dois modelos e limite de quota na conta do projeto com ensaio sintético, calibrar a recuperação e medir latência a frio e a quente. Validar a disponibilidade do ambiente Android e iOS. Esses passos são evidências de implementação e do ensaio, e não novas decisões funcionais. MCP de documentação Gemini permanece opcional. [Integração com agentes de desenvolvimento](https://aistudio.google.com/docs/coding-agents).
