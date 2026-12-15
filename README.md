<div align="center">

# 📋 OrçaFácil AI

**Inteligência artificial aplicada à geração de orçamentos de serviços**

![React Native](https://img.shields.io/badge/React_Native-Mobile-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Local-003B57?logo=sqlite)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4)
![Tests](https://img.shields.io/badge/Testes-58%2F58-brightgreen)
![Platforms](https://img.shields.io/badge/Plataformas-Android%20%7C%20iOS-blue)

Projeto acadêmico — Pós-graduação em Desenvolvimento Mobile | UTFPR — 2026

[Visão geral](#-visão-geral) • [Arquitetura](#-arquitetura) • [Inteligência artificial](#-inteligência-artificial) • [Instalação](#-instalação-e-execução) • [Resultados](#-resultados-e-validação)

</div>

## Android 1.0.1 · demonstração acadêmica

[Baixar APK](https://expo.dev/artifacts/eas/OvKPOtxMeE6q4ctRBE-tQ7qAqHaOHyMK2Jztq7GayAY.apk) · [Evidências, ressalvas e SHA-256](docs/evidencias/apk-1.0.1/README.md) · [Verificar mock HTTPS](https://orcafacil-utfpr26-d25261--p568k7fomu.expo.app/health)

Distribuição interna de 15/12/2026. O mock hospedado no Expo funciona sem o Mac. Use apenas dados fictícios. A interpretação requer internet. O catálogo, o orçamento manual, o histórico e a emissão de PDF são locais. O descarte foi validado após atualização sobre a versão 1.0.0. Houve um alerta de espera do teclado no emulador durante entrada automatizada longa, sem recorrência em duas repetições.

## 🎯 Visão geral

O **OrçaFácil AI** é um aplicativo mobile multiplataforma destinado a profissionais autônomos e prestadores de serviços que precisam elaborar, organizar e compartilhar orçamentos de maneira prática e segura.

A proposta é transformar solicitações em linguagem natural em itens de orçamento revisáveis, utilizando inteligência artificial generativa e recuperação semântica de serviços cadastrados. O profissional mantém o controle sobre as quantidades, os serviços selecionados e a confirmação final.

> A IA interpreta a solicitação. O catálogo fornece os preços. O domínio financeiro calcula. O profissional confirma.

### Objetivos acadêmicos

- Aplicar técnicas de Prompt Engineering, Zero-Shot, Few-Shot e Role Prompting.
- Integrar um modelo generativo a uma aplicação mobile com saída estruturada.
- Explorar embeddings e recuperação semântica de informações.
- Implementar guardrails, validação de evidências e Human-in-the-Loop.
- Aplicar Spec-Driven Development e práticas de Harness Engineering.
- Avaliar experimentalmente qualidade, disponibilidade e latência do provedor de IA.

## 📱 Funcionalidades

| Funcionalidade        | Descrição                                                                  |
| --------------------- | -------------------------------------------------------------------------- |
| Dashboard             | Indicadores financeiros, quantidade de serviços e orçamentos recentes.     |
| Catálogo de serviços  | Cadastro, edição, preço unitário, unidade de medida e fracionamento.       |
| Orçamento manual      | Inclusão de serviços e cálculo determinístico dos valores.                 |
| Orçamento inteligente | Interpretação de texto e sugestões semânticas de serviços.                 |
| Revisão humana        | Correção de quantidades, unidades e associações antes da confirmação.      |
| Histórico             | Pesquisa, filtros por origem e período, detalhamento e reemissão.          |
| PDF                   | Documento A4 com paginação, cabeçalhos repetidos e total geral.            |
| Compartilhamento      | Seletor nativo de compartilhamento Android e iOS.                          |
| Persistência local    | SQLite com migrações, transações e snapshots históricos.                   |
| Offline               | Operações locais sem dependência do Gemini; interpretação real exige rede. |

## 🖼️ Interface

<div align="center">
<table>
<tr><th>Dashboard</th><th>Catálogo</th><th>Orçamento manual</th></tr>
<tr>
<td><img src="docs/evidencias/002/002-painel.png" width="220" alt="Dashboard do aplicativo" /></td>
<td><img src="docs/evidencias/002/002-catalogo.png" width="220" alt="Catálogo de serviços" /></td>
<td><img src="docs/evidencias/002/002-manual.png" width="220" alt="Orçamento manual" /></td>
</tr>
<tr><th>Orçamento inteligente</th><th>Histórico</th><th>Detalhamento</th></tr>
<tr>
<td><img src="docs/evidencias/002/002-ia.png" width="220" alt="Revisão inteligente" /></td>
<td><img src="docs/evidencias/002/002-historico.png" width="220" alt="Histórico de orçamentos" /></td>
<td><img src="docs/evidencias/002/002-detalhe.png" width="220" alt="Detalhamento de orçamento" /></td>
</tr>
</table>
</div>

As evidências utilizam dados sintéticos. Exemplos de documentos: [PDF simples](docs/evidencias/002/manual-84750.pdf) e [PDF multipágina](docs/evidencias/002/multipagina-ios.pdf).

## 🛠️ Tecnologias

| Camada                  | Tecnologias                                                       |
| ----------------------- | ----------------------------------------------------------------- |
| Mobile                  | React Native, Expo SDK 58, Expo Router, TypeScript                |
| Interface               | Lucide React Native, React Native SVG                             |
| Persistência            | Expo SQLite                                                       |
| Documentos              | Expo Print, Expo Sharing, Expo File System                        |
| Backend                 | Node.js 24, Express, TypeScript                                   |
| Inteligência artificial | Google Gemini SDK, geração estruturada, embeddings                |
| Validação               | Zod, validação determinística de evidências                       |
| Qualidade               | ESLint, TypeScript strict, Node Test Runner, XCTest, Expo Doctor  |
| Desenvolvimento         | Git, GitHub, GitHub Spec Kit, Codex, Skills, AGENTS.md, Git hooks |

## 🏗️ Arquitetura

```mermaid
flowchart TD
    U[Profissional] --> M[React Native / Expo]
    M --> C[Catálogo SQLite]
    M -->|Solicitação e referências do catálogo| B[API Node.js / Express]
    B --> P[Minimização e Prompt Builder]
    P --> G[Gemini - geração estruturada]
    G --> V[Zod e validação de evidências]
    V --> E[Embeddings e similaridade de cosseno]
    E --> R[Sugestões semânticas]
    R --> H[Revisão humana no mobile]
    C --> H
    M -->|Orçamento manual| H
    H --> F[Domínio financeiro determinístico]
    F --> S[SQLite - orçamento e snapshots]
    S --> D[Dashboard e histórico]
    S --> PDF[PDF e compartilhamento]
```

O backend protege a credencial do Gemini e executa a interpretação e recuperação semântica. O aplicativo mantém o catálogo financeiro, a revisão, os cálculos e a persistência local. Preços não são decididos pelo modelo generativo.

### Estrutura do repositório

```text
OrcaFacil_AI_UTFPR_2026/
├── src/
│   ├── app/                 # Rotas e telas Expo Router
│   ├── components/          # Componentes reutilizáveis
│   ├── database/            # SQLite, migrações e repositórios
│   ├── domain/orcamento/    # Regras de negócio e cálculos
│   ├── hooks/               # Estado e fluxos de interação
│   └── services/            # API, consultas e PDF
├── backend/
│   ├── src/
│   │   ├── api/             # Contratos e endpoints HTTP
│   │   ├── config/          # Ambiente e calibração
│   │   ├── ia/              # Gemini, prompts e embeddings
│   │   ├── services/        # Interpretação e recuperação
│   │   └── validation/      # Guardrails e privacidade
│   ├── scripts/             # Sondagem e experimentos reais
│   └── tests/
├── specs/                   # Especificações SDD
├── .specify/                # Constituição e configuração
├── .agents/skills/          # Skills de desenvolvimento
├── .githooks/               # Validações de commit
├── docs/                    # ADRs, documentação e evidências
├── tests/                   # Testes mobile e integração
└── AGENTS.md                # Instruções para agentes
```

## 🤖 Inteligência artificial

### Prompt Engineering

O Prompt Builder v2 organiza instruções de papel, regras de extração, exemplos Few-Shot e restrições de saída. A estratégia Zero-Shot é utilizada como controle experimental. Quantidades, unidades e trechos de evidência devem corresponder à solicitação original.

### Structured Output e guardrails

A resposta do Gemini é estruturada em JSON e validada com Zod e verificações determinísticas. O sistema distingue respostas válidas completas, respostas válidas com pendências e respostas inválidas. Evidências inconsistentes ou violações de integridade provocam rejeição da resposta; pendências legítimas exigem revisão antes da confirmação.

### Embeddings e recuperação semântica (RAG)

O sistema representa serviços e ocorrências em vetores de 768 dimensões e utiliza similaridade de cosseno para recuperar candidatos do catálogo. No provedor real, a recuperação fundamenta as sugestões exibidas na revisão humana. A demonstração simulada usa um dublê.

Trata-se de uma arquitetura de recuperação semântica aplicada à revisão, inspirada em RAG: não há uma segunda geração para selecionar preços ou produzir o orçamento financeiro. A associação automática permanece desabilitada enquanto a calibração não satisfizer os critérios de aceitação.

| Configuração experimental | Valor                   |
| ------------------------- | ----------------------- |
| Modelo de geração         | `gemini-3.5-flash-lite` |
| Modelo de embeddings      | `gemini-embedding-2`    |
| Dimensões                 | 768                     |
| Prompt                    | v2                      |
| Estratégia principal      | Few-Shot                |

### Segurança e Human-in-the-Loop

- Credenciais do Gemini exclusivamente no backend, via variáveis de ambiente.
- Minimização de dados e bloqueio de conteúdo cuja sanitização seja inconclusiva.
- Validação de evidências, quantidades, unidades e referências do catálogo.
- Serviços desconhecidos não recebem preços inventados.
- Pendências impedem a confirmação financeira.
- Sem retentativas automáticas de geração; o usuário controla novas tentativas.
- Logs sanitizados, sem credenciais ou respostas brutas do provedor.

### Exemplo de utilização

> Preciso pintar 2,5 metros quadrados de parede da cozinha, instalar 3 tomadas e colocar 10 metros quadrados de piso.

| Serviço              | Quantidade | Preço unitário |      Subtotal |
| -------------------- | ---------: | -------------: | ------------: |
| Pintura de parede    |     2,5 m² |       R$ 25,00 |      R$ 62,50 |
| Instalação de tomada |       3 un |       R$ 45,00 |     R$ 135,00 |
| Instalação de piso   |      10 m² |       R$ 65,00 |     R$ 650,00 |
| **Total**            |            |                | **R$ 847,50** |

O usuário revisa as sugestões, confirma os itens e gera o orçamento. Este cenário foi validado com backend simulado; não constitui prova de sucesso do pedido completo com Gemini real.

## 💰 Integridade financeira

Os valores monetários são representados em centavos inteiros, com precisão intermediária baseada em BigInt. O arredondamento HALF_UP ocorre por item antes da soma dos subtotais. Quantidades admitem até seis casas decimais, conforme a unidade e a permissão de fracionamento.

Snapshots preservam nome, descrição, unidade, fracionamento e preço do serviço no momento da associação. Alterações posteriores no catálogo não modificam orçamentos confirmados. A confirmação utiliza transações e controles de idempotência.

## 📐 Metodologia de desenvolvimento

O projeto utiliza **Spec-Driven Development (SDD)** com [GitHub Spec Kit](https://github.com/github/spec-kit). A implementação é orientada por requisitos, critérios de aceitação, contratos, decisões arquiteturais e evidências verificáveis.

```mermaid
flowchart LR
    A[Constitution] --> B[Specify] --> C[Clarify] --> D[Plan] --> E[Checklist] --> F[Tasks] --> G[Analyze] --> H[Implement] --> I[Converge]
```

| Especificação                                                          | Escopo                                               | Progresso registrado |
| ---------------------------------------------------------------------- | ---------------------------------------------------- | -------------------: |
| [001 — Orçamento inteligente](specs/001-orcamento-inteligente/spec.md) | IA, recuperação semântica, revisão e cálculo         |       55/62 — 88,71% |
| [002 — Gestão de orçamentos](specs/002-gestao-orcamentos/spec.md)      | Manual, histórico, dashboard, PDF e compartilhamento |       44/49 — 89,80% |
| **Total**                                                              |                                                      |  **99/111 — 89,19%** |

Em 14/12, a base original tinha 99/106 tarefas concluídas (93,40%). A tabela inclui cinco verificações adicionais abertas em Converge. O percentual mede tarefas, sem ponderar esforço.

**Parecer acadêmico com ressalvas** · [Auditoria final e distribuição do APK](docs/evidencias/converge-final.md) · [Slides editáveis](docs/evidencias/conceitos-apresentacao.pptx)

### Harness Engineering e Context Engineering

A constituição do projeto, o arquivo AGENTS.md, as Skills, os contratos, os checklists e os hooks fornecem contexto e restrições aos agentes de desenvolvimento. O Codex auxilia a implementação e a validação, sob supervisão humana. O uso de MCP é previsto quando aplicável; não é apresentado como uma integração de runtime do aplicativo.

## 🚀 Instalação e execução

### Pré-requisitos

- Git e Node.js 24 LTS com npm.
- Android Studio e emulador Android, ou dispositivo compatível com Expo.
- Para iOS: macOS, Xcode e simulador, ou dispositivo compatível com Expo.
- Chave Google Gemini somente para o modo real.

```bash
git clone https://github.com/cleverson-tiago-ramos/OrcaFacil_AI_UTFPR_2026.git
cd OrcaFacil_AI_UTFPR_2026
npm ci
npm --prefix backend ci
git config core.hooksPath .githooks
```

### Modo simulado — demonstração sem credenciais

Terminal 1:

```bash
npm --prefix backend run dev:mock
```

Terminal 2 — escolha uma plataforma:

```bash
# Android Emulator
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000 npx expo start --android

# iOS Simulator
EXPO_PUBLIC_API_URL=http://127.0.0.1:3000 npx expo start --ios
```

O mock reproduz o contrato REST com fixtures controladas. Não executa inferência real nem consome quota do Gemini. Para APK em dispositivo físico, defina EXPO_PUBLIC_API_URL no ambiente preview antes do build com o endereço HTTPS do mock em rede controlada. A URL é pública. Nunca inclua tokens ou chaves. Veja o [procedimento de distribuição](docs/evidencias/converge-final.md#distribuição-android).

### Modo real — Google Gemini

Crie uma chave no [Google AI Studio](https://aistudio.google.com/api-keys). Na raiz do projeto:

```bash
test -f backend/.env || cp backend/.env.example backend/.env
```

Edite `backend/.env`:

```dotenv
PORT=3000
GEMINI_API_KEY=SUA_CHAVE_AQUI
GEMINI_GENERATION_MODEL=gemini-3.5-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-2
RUN_REAL_TESTS=0
```

Encerre o backend simulado antes de iniciar o real na mesma porta:

```bash
npm --prefix backend run dev
```

Inicie o mobile com os comandos da seção anterior. Nunca coloque a chave em `EXPO_PUBLIC_*` nem versione o arquivo `.env`.

### API

| Método | Endpoint                        | Finalidade                            |
| ------ | ------------------------------- | ------------------------------------- |
| GET    | `/health`                       | Verificação de disponibilidade        |
| POST   | `/v1/orcamentos/interpretacoes` | Interpretação estruturada e sugestões |

```bash
curl -i http://127.0.0.1:3000/health
```

Consulte o [contrato de interpretação](specs/001-orcamento-inteligente/contracts/orcamento-inteligente.md) para conhecer os campos, estados e erros da API.

## 🧪 Resultados e validação

### Validações locais

```bash
npm run validate
npx expo-doctor
git diff --check
```

| Verificação                          | Último resultado registrado |
| ------------------------------------ | --------------------------- |
| Testes mobile                        | 41/41                       |
| Testes backend                       | 17/17                       |
| Total de testes automatizados locais | **58/58**                   |
| Expo Doctor                          | **20/20**                   |
| ESLint e TypeScript                  | Aprovados                   |
| Git Diff Check                       | Aprovado                    |

Os testes locais não equivalem à aprovação dos experimentos reais com Gemini nem ao aceite integral de acessibilidade.

### Validação multiplataforma

| Cenário                       | Android — Pixel 8 | iOS — iPhone 17                       |
| ----------------------------- | ----------------- | ------------------------------------- |
| Execução do aplicativo        | Validada          | Validada                              |
| SQLite, migração e reabertura | Validado          | Validado                              |
| Orçamento de R$ 847,50        | Validado          | Validado                              |
| Arredondamento HALF_UP        | Validado          | Validado                              |
| PDF e recebimento local       | Validado          | Validado                              |
| PDF de 40 itens / 4 páginas   | Validado          | Validado                              |
| Fontes ampliadas              | Verificadas       | Verificadas                           |
| Fluxo offline pela interface  | Validado          | Aceite complementar pendente          |
| Leitor de tela                | TalkBack parcial  | VoiceOver pendente de aceite integral |

A escuta do TalkBack ainda depende de confirmação humana. O iPhone 17 é simulado e não há aparelho físico para VoiceOver. O retorno do foco não foi comprovado. As fontes foram verificadas em configurações específicas, sem homologação integral a 200%. Consulte a [matriz nativa](docs/evidencias/nativo-14a6920/acessibilidade.md).

### Experimentos reais com Gemini — prompt v2

No controle exploratório com a solicitação `Instalar 3 tomadas`, a resposta Zero-Shot foi rejeitada pelo schema Zod, enquanto Few-Shot passou pela validação e recuperou o serviço esperado. A similaridade observada foi **0,798966**. Uma única comparação não demonstra superioridade geral de uma estratégia.

A calibração iniciou cinco dos 14 casos de ajuste, processou um integralmente e não executou os 16 casos de aceitação independente nesta rodada. O critério de cobertura mínima de 80% e ausência de associações incorretas no conjunto completo não foi comprovado.

| Indicador                | Cache aquecido | Cache frio |
| ------------------------ | -------------: | ---------: |
| Tentativas               |             10 |          8 |
| Sucessos                 |              5 |          2 |
| Taxa de sucesso          |            50% |        25% |
| HTTP 503                 |              0 |          4 |
| Timeouts                 |              5 |          2 |
| p95 parcial dos sucessos |       2.218 ms |   3.699 ms |

Os lotes foram interrompidos após falhas consecutivas. Os percentis são parciais e não comprovam o cumprimento da meta de oito segundos. A disponibilidade do provedor e os timeouts permanecem limitações relevantes.

Para repetir experimentos, com credencial e quota disponíveis, utilize dados sintéticos:

```bash
RUN_REAL_TESTS=1 npm --prefix backend run sondar
RUN_REAL_TESTS=1 npm --prefix backend run calibrar
RUN_REAL_TESTS=1 npm --prefix backend run medir:latencia -- aquecido
RUN_REAL_TESTS=1 npm --prefix backend run medir:latencia -- frio
```

Esses comandos consomem quota real. Execute-os de forma controlada e não altere manualmente a aprovação da calibração para contornar os critérios.

## 📚 Documentação e evidências

| Documento                                           | Conteúdo                   |
| --------------------------------------------------- | -------------------------- |
| [Constituição](.specify/memory/constitution.md)     | Princípios e governança    |
| [AGENTS.md](AGENTS.md)                              | Contexto para agentes      |
| [Spec 001](specs/001-orcamento-inteligente/spec.md) | Requisitos de IA           |
| [Spec 002](specs/002-gestao-orcamentos/spec.md)     | Requisitos de gestão       |
| [Gemini](docs/evidencias/gemini.md)                 | Diagnóstico e experimentos |
| [Calibração](docs/evidencias/calibracao.md)         | Recuperação semântica      |
| [Latência](docs/evidencias/latencia.md)             | Medições e limitações      |
| [Aceite 002](docs/evidencias/002-aceite.md)         | Rastreabilidade funcional  |
| [Android](docs/evidencias/002-android.md)           | Evidências nativas         |
| [iOS](docs/evidencias/002-ios.md)                   | Evidências nativas         |
| [Paginação](docs/evidencias/002-paginacao.md)       | PDF multiplataforma        |
| [ADR de gestão](docs/adr/gestao-orcamentos.md)      | Decisões arquiteturais     |
| [Demonstração](docs/evidencias/002-demonstracao.md) | Roteiro acadêmico          |

## 🚧 Limitações e próximos passos

- [ ] T050 — concluir calibração semântica independente.
- [ ] T051 — concluir ensaios reais de latência.
- [ ] T053 / T054 — concluir aceite Android e iOS da especificação 001.
- [ ] T044 / T045 — concluir aceite complementar e acessibilidade da especificação 002.
- [ ] T047 — consolidar aceite integrado.
- [ ] 001 T060–062 e 002 T048–049 — conferir resultados das pendências no aceite.
- [x] [APK 1.0.0 gerado e testado](docs/evidencias/apk-preview.md) em 14/12.
- [x] [Descarte manual e inteligente no APK 1.0.1](docs/evidencias/apk-1.0.1/README.md) verificado no Pixel 8 em 15/12.

O MVP não inclui autenticação, pagamentos, sincronização em nuvem, múltiplas empresas ou interpretação por áudio e imagem. A associação automática permanece desabilitada. O modo simulado é uma contingência explícita para demonstração funcional, não um substituto para evidência experimental real.

## 🎓 Contexto acadêmico e autoria

**Autor:** Cleverson Tiago Ramos
**Instituição:** Universidade Tecnológica Federal do Paraná (UTFPR)
**Formação:** Pós-graduação em Desenvolvimento Mobile
**Ano:** 2026
**Projeto:** OrçaFácil AI — App de Geração Inteligente de Orçamentos

[GitHub do autor](https://github.com/cleverson-tiago-ramos) • [Repositório do projeto](https://github.com/cleverson-tiago-ramos/OrcaFacil_AI_UTFPR_2026)

---

<div align="center">

**OrçaFácil AI — Tecnologia mobile, inteligência artificial e controle humano.**

Desenvolvido para fins acadêmicos — UTFPR 2026.

</div>
