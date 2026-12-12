# Plano de implementação — Orçamento Inteligente

**Funcionalidade ativa** — `001-orcamento-inteligente`
**Data** — 2026-12-11
**Especificação** — [spec.md](spec.md)
**Responsável** — Cleverson Tiago Ramos, Pós-graduação em Desenvolvimento Mobile, UTFPR
**Apresentação** — 16/12/2026

## Resumo

Entregar um fluxo Android e iOS que recebe uma solicitação em português, interpreta as ocorrências com Gemini e recupera serviços do catálogo. O aplicativo associa serviços do SQLite, captura o Service Snapshot, calcula os valores, apresenta pendências e grava o orçamento somente após revisão e confirmação humanas. O catálogo mínimo e a gravação local são dependências essenciais. Dashboard, criação manual completa, tela de histórico, PDF e compartilhamento pertencem a outras entregas. O domínio financeiro deve poder ser reutilizado pelo orçamento manual. Histórico e PDF devem consumir os valores confirmados.

## Contexto técnico

| Aspecto | Decisão |
|---|---|
| Linguagem | TypeScript 6.0.3 com `strict` já ativo na raiz. Node.js 24.18.0 e npm 11.16.0 observados. Backend com configuração TypeScript própria e verificação separada. |
| Mobile instalado | React Native 0.88.2, Expo 58.1.2, Expo Router 58.0.35, Expo SQLite 58.0.18, Lucide React Native 1.90.0, Zod 4.6.7. Expo Print 58.0.9 e Expo Sharing 58.0.24 já disponíveis para etapas futuras. |
| Ferramentas mobile instaladas | ESLint 9.39.5, `eslint-config-expo` 58.0.4 e `eslint.config.js` presentes. Usar o lint existente. |
| Backend proposto | O diretório está vazio. Express 5, SDK oficial `@google/genai`, Zod 4, TypeScript 6 e tipos Node 24 e Express 5. Fixar versões resolvidas em lockfile na implementação após checar compatibilidade. Usar suporte a `.env` do Node. |
| Persistência | SQLite local com migrações incrementais e transações. Backend sem banco e sem armazenamento de propostas. Cache vetorial efêmero. |
| Plataformas | Android e iOS, observando os mínimos do Expo SDK 58 e testando em aparelho ou simulador compatível. |
| Testes | `node:test` para domínio puro TypeScript e API com adaptador Gemini falso. Suíte nativa de persistência em Android e iOS com banco efêmero, via rota de desenvolvimento. Ensaios com Gemini real exigem `npm run test:real` no backend. |
| Desempenho | Orçamento de 12 s no backend e 14 s no aplicativo. Meta inicial de até 8 s no p95 em rede estável, a medir com catálogo aquecido. Sem retentativas automáticas. |
| Limites iniciais | Até 2.000 caracteres por solicitação, 100 serviços, 20 ocorrências e 128 KiB de JSON recebido. Acima dos limites, apresentar instrução para reduzir o pedido ou catálogo. |
| Escala | Uma demonstração acadêmica individual. Sem infraestrutura adicional de autenticação, Docker, PostgreSQL, Redis ou banco vetorial. |

Referências de compatibilidade. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) e [Express 5 com TypeScript](https://expressjs.com/en/5x/starter/installing/).

## Verificação da constituição

| Princípio | Controle de desenho e evidência esperada |
|---|---|
| I. Simplicidade | Telas, componentes, domínio, SQLite e cliente REST em `src/`. API isolada em `backend/`. Um fluxo explícito, sem ORM ou orquestrador. |
| II. Mobile | Dependências constitucionais verificadas no manifesto e na instalação. Validação em Android e iOS no guia. |
| III. IA responsável | Extração e recuperação são sugestões. Catálogo local determina dados e preços. Código realiza cálculos e pessoa confirma. |
| IV. Segurança | Node.js intermedeia Gemini. Chave no backend, schemas Zod em ambas as fronteiras, minimização e logs sem conteúdo. |
| V. SDD | Spec e Clarify são entradas do plano. Contrato e validações rastreiam requisitos. Próximo artefato pertence à etapa Checklist. |
| VI. Harness | Orientação do agente, scripts, lint, tipos, testes, revisão humana e ADRs previstos abaixo. MCP é opcional e exclusivo de desenvolvimento. |
| VII. Qualidade | Testes determinísticos para cálculos, IA inválida e serviços ausentes, acrescidos dos cenários de revisão. |
| VIII. MVP | Entrega limitada a orçamento inteligente, catálogo mínimo e persistência da confirmação. |

Verificação inicial e pós-desenho concluídas. O modelo, o contrato e o guia cobrem as exigências aplicáveis ao plano. A comprovação de execução pertence às etapas de implementação e validação.

## Estrutura do projeto

### Documentação da funcionalidade

```text
specs/001-orcamento-inteligente/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/orcamento-inteligente.md
├── quickstart.md
└── checklists/requirements.md
```

### Código previsto

```text
src/
├── app/                  # rota de criação e revisão, com Expo Router
├── components/           # formulário, lista revisável e indicação de pendências
├── hooks/                # estado efêmero, submissão e proteção de saída
├── domain/orcamento/     # validação, associação, consolidação e cálculo
├── database/             # migrações e acesso a catálogo e orçamentos
└── services/             # cliente REST e validação de contrato
backend/
├── src/
│   ├── api/              # rotas, limites e mapeamento de erros
│   ├── validation/       # schemas de entrada, extração e saída
│   ├── ia/               # adaptador Gemini e construção dos prompts
│   └── services/         # interpretação, recuperação e classificação
└── tests/                # API e adaptador simulado
tests/                    # domínio puro e regressões do cliente
scripts/                  # comandos de validação
```

A apresentação depende de serviços e regras de domínio. O domínio permanece independente de React Native, SQLite e Gemini. O cliente valida o contrato de rede localmente. Cada lado mantém seu schema enquanto houver apenas uma fronteira pública, com fixtures de contrato em comum para detectar divergências.

## Pipeline e responsabilidades

1. O mobile valida a entrada e verifica o catálogo. Com catálogo vazio, oferece atalho ao cadastro mínimo e o recarrega ao voltar. Mantém o texto integral na tela e cria uma versão minimizada com mapa de evidência local. Bloqueia acionamentos simultâneos e associa a chamada a uma tentativa da tela.
2. O backend valida o JSON e aplica limites antes de chamar o provedor. O Prompt Builder separa papel, instruções fixas e conteúdo da solicitação. Gera ocorrências com evidências textuais, em JSON estrutural.
3. Aplicar a [matriz A/B/C](contracts/orcamento-inteligente.md#classificação-e-evidência-verificável). Validar estrutura com Zod e fatias, valores e vínculo com o texto por regras determinísticas. O mobile confere as evidências contra o original pelo mapa local. Uma ausência documentada pode gerar pendência. Afirmações sem evidência ou violações de integridade invalidam a resposta inteira.
4. O backend recupera candidatos com embeddings e cosseno, classifica conforme critérios calibrados e retorna referências do conjunto enviado. Esse é o passo de RAG. Se a calibração não for aprovada, tanto sugestões lexicais quanto semânticas exigem escolha manual. O contexto recuperado fundamenta a associação pelo código, sem pedir ao modelo uma decisão final.
5. Só a resposta ativa de uma tela aberta pode alterar a revisão. Descartar respostas canceladas, expiradas ou superadas. O mobile verifica os candidatos na versão local do catálogo. Captura atomicamente os dados vigentes na associação. Se os dados semânticos mudarem entre envio e associação, invalida a sugestão afetada e pede escolha manual. Propostas já associadas conservam seus snapshots após edições ou exclusões no catálogo.
6. O domínio valida quantidade e unidade pelo snapshot, indica unidade assumida quando cabível e calcula subtotais com HALF_UP, valida gratuidade explícita e aplica os limites monetários e de quantidade. A tela permite edição, remoção e consolidação manual. Pendências não entram no total parcial e impedem finalizar.
7. Ao confirmar, revalidar e salvar orçamento, itens e snapshots em uma transação. Em erro de gravação, manter a proposta na tela e permitir nova confirmação sem duplicar o orçamento.

## Segurança e privacidade

- Prever `backend/.env` ignorado explicitamente pelo Git antes de cadastrar segredos e `backend/.env.example` apenas com nomes e valores fictícios. A configuração atual ignora `.env*.local`, portanto exige cobertura para `backend/.env`. Somente a URL da API pode ser configuração pública do mobile.
- Enviar descrições de serviço minimizadas e chaves opacas por solicitação. Omitir nomes de clientes, contatos, endereços e campos de cadastro dispensáveis. Usar filtragem conservadora no mobile e revisão de minimização no backend. Descrições e textos são dados não confiáveis. Se a filtragem estiver inconclusiva em qualquer fronteira, bloquear o envio ao Gemini, orientar revisão e preservar o texto. Testar também dados em descrições e casos ambíguos. Não registrar conteúdo sensível.
- Sem ferramentas, execução de ações ou escrita pelo modelo. Validar a resposta com Zod e checar referências, quantidade e unidade contra o conteúdo de origem. Traduzir erros no mobile a partir de códigos estáveis.
- Prever limite em memória de 6 solicitações por minuto por IP e até 2 interpretações simultâneas no processo. O excesso retorna 429. Em demonstração, usar rede controlada ou HTTPS com controle de exposição e orçamento de provedor. Evitar confiar em cabeçalhos de encaminhamento sem proxy explicitamente configurado.
- Registrar apenas identificador da requisição, código, etapa e duração. Omitir prompts, corpos, vetores, contatos, chaves e erros brutos do SDK. Usar fixtures sintéticas inclusive no ensaio real.

## Experiência acessível

Aplicar RF-019 ao formulário, estados de geração, revisão e erros. O roteiro cobre TalkBack, VoiceOver, foco, contraste, tamanho de toque e fonte ampliada. O atalho de catálogo atende apenas ao cadastro mínimo necessário para a funcionalidade.

## Harness Engineering e validação

| Controle | Aplicação planejada |
|---|---|
| Orientação e contexto | Reutilizar `AGENTS.md` e Agent Skills existentes. Para cada mudança, fornecer constituição, requisitos, contrato, casos de teste e docs oficiais do SDK em uso. |
| Verificação | Usar comandos de lint, tipos mobile e backend, testes unitários e de contrato. Reutilizar ESLint, `eslint-config-expo` e `eslint.config.js` existentes para o mobile. Definir configuração adequada ao backend quando ele for criado. Separar o backend do escopo do TS Expo quando o backend ganhar configuração própria. |
| Hooks e revisão | Prever hook de pré-commit local e opcional para verificações rápidas quando suportado. `npm run validate` e o hook usam apenas suítes comuns sem chamadas reais. Revisão humana e registros separados dos resultados. |
| ADRs | [research.md](research.md) registra decisões e alternativas da feature. Promover decisões compartilhadas para ADRs em `docs/` na implementação quando necessário. |
| MCP | Avaliar MCP oficial de documentação Gemini para consultas de referência durante o desenvolvimento, em modo de leitura e sem dados do catálogo. As páginas oficiais suprem a mesma necessidade se a integração estiver indisponível. |
| IA em execução | A API usa Gemini para extração e embeddings. Os mecanismos de desenvolvimento e validação não fazem parte do aplicativo. |

## Sequência e riscos para a apresentação

- **Até 12/12** — Sondar acesso, credenciais, quota e recursos dos modelos com entradas sintéticas, em paralelo ao catálogo local, domínio financeiro e fixtures. A sondagem independe do adaptador.
- **13 a 14/12** — Integrar cliente, API e revisão. Validar transação local, maturidade dos casos de falha e correspondências calibradas.
- **15/12** — Fechar validação funcional e preparar roteiro com `npm run dev:mock` identificado. Em paralelo, ensaiar Android/iOS, integração real, latência e calibração quando houver ambiente disponível. Registrar bloqueios sem aprovar casos não executados.
- **16/12** — Apresentar a cadeia de IA e o controle humano. O modo simulado serve para demonstrar o fluxo se a rede falhar. A integração real é validada separadamente.

Riscos que permanecem são acesso e quota Gemini, latência com cache frio, disponibilidade de dispositivo iOS, qualidade do conjunto rotulado e prazo curto. O plano fixa modelos, limites e critérios de aceitação. Calibração, medição e confirmação de disponibilidade dependem da implementação e dos ensaios. Em caso de falha na calibração, usar revisão manual para correspondências semânticas não aprovadas.

## Controle de complexidade

Nenhuma exceção à constituição foi identificada no desenho.
