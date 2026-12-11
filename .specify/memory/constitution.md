<!--
Relatório de impacto da sincronização
- Versão: template sem versão → 1.0.0 (adoção inicial).
- Princípios: I a VIII substituem os exemplos do template.
- Seções preenchidas: Identificação, Objetivo e Governança.
- Templates dependentes verificados: plano, especificação, tarefas e checklist.
- A obrigatoriedade de testes definida no princípio VII prevalece sobre a
  indicação genérica de testes opcionais no template de tarefas.
- Pendências: nenhuma.
-->

# Constituição do OrçaFácil AI — UTFPR 2026

## Princípios fundamentais

### I. Simplicidade arquitetural

- A arquitetura deve ser simples, modular e sustentável, com responsabilidades
  separadas entre apresentação, regras de negócio, persistência e integrações.
- O código-fonte do aplicativo deve ficar em `src/`. As rotas do Expo Router
  devem ficar em `src/app/`.
- Fluxos com necessidades comuns devem reutilizar componentes e regras existentes.
  Novas abstrações devem atender a uma necessidade demonstrável da funcionalidade.

### II. Desenvolvimento mobile

- O aplicativo deve usar React Native, Expo SDK 58, TypeScript, Expo Router,
  Expo SQLite, Expo Print, Expo Sharing, Lucide React Native e Zod.
- Os fluxos do MVP devem ser compatíveis com Android e iOS, com validação em ambas
  as plataformas. A navegação deve usar Expo Router, a persistência local deve
  usar Expo SQLite, a geração de PDF deve usar Expo Print e o compartilhamento
  nativo deve usar Expo Sharing.

### III. Inteligência Artificial responsável

- A IA deve auxiliar na interpretação de pedidos em linguagem natural e na
  identificação de serviços cadastrados. Suas sugestões devem ser apresentadas
  ao usuário para revisão e edição.
- A IA jamais deve inventar preços. Todo preço deve vir do catálogo cadastrado
  pelo usuário. Serviços sem correspondência devem ser sinalizados para revisão
  e permanecer sem preço até que o usuário identifique ou cadastre o serviço.
- O código deve realizar todos os cálculos financeiros de forma determinística
  com os valores do catálogo e as quantidades revisadas. O modelo de linguagem
  não pode definir preços nem calcular valores financeiros.
- O plano deve justificar as técnicas aplicáveis a cada fluxo, considerando
  Prompt Engineering, Zero-Shot Prompting, Few-Shot Prompting, Role Prompting,
  Prompt Builder, Prompt Chaining, Structured Output em JSON, Generation Config,
  RAG com recuperação semântica, Embeddings, similaridade semântica, Guardrails
  e Human-in-the-Loop.

### IV. Segurança e privacidade

- Um backend Node.js deve intermediar a comunicação com o provedor de IA.
  As chaves de API devem ficar no backend, em variáveis de ambiente, e jamais
  ser expostas no aplicativo mobile. Arquivos contendo segredos não podem ser
  versionados.
- Entradas e respostas estruturadas da IA devem ser validadas com Zod antes de
  serem usadas. Respostas inválidas devem ser rejeitadas.
- O backend deve enviar ao provedor de IA apenas os dados pessoais estritamente
  necessários à interpretação do pedido.
- A finalização de qualquer orçamento exige revisão e confirmação humanas.

### V. Spec-Driven Development

- Todo desenvolvimento deve seguir o fluxo do GitHub Spec Kit, nesta ordem
  **Constitution → Specify → Clarify → Plan → Checklist → Tasks → Analyze →
  Implement → Converge**.
- Cada funcionalidade deve ter requisitos, critérios de aceite e validações
  verificáveis. O plano deve verificar a conformidade com esta constituição e
  as tarefas devem incluir as verificações aplicáveis.

### VI. Harness Engineering

- Os agentes de IA usados no desenvolvimento devem ser orientados por
  `AGENTS.md`, Agent Skills, Context Engineering e documentação técnica.
  MCP deve ser usado quando aplicável e hooks de validação quando suportados.
- O trabalho dos agentes deve passar por testes automatizados, verificação de
  tipos, lint e supervisão humana.
- A documentação técnica deve identificar os mecanismos que orientam e
  validam o trabalho dos agentes de desenvolvimento e os mecanismos de IA
  executados pelo aplicativo e pelo backend durante o uso do produto.

### VII. Qualidade e testes

- O TypeScript deve usar configuração de tipagem rigorosa (`strict`).
- Testes automatizados devem validar as regras de negócio e cobrir cálculos
  financeiros, respostas inválidas da IA e serviços ausentes do catálogo.
- As especificações devem identificar os cenários de teste aplicáveis. Os planos
  e as listas de tarefas devem incluir esses testes, mesmo quando o template
  genérico indicar testes opcionais.
- Antes de concluir uma tarefa de desenvolvimento, devem ser executados os
  testes aplicáveis, a verificação de tipos e o lint. Os resultados devem ser
  registrados na validação da tarefa.
- Decisões arquiteturais relevantes devem ser documentadas com sua motivação.

### VIII. Escopo do MVP

O MVP deve contemplar:

- Dashboard inicial.
- Cadastro de serviços e preços.
- Criação manual de orçamentos.
- Criação inteligente de orçamentos por texto.
- Revisão e edição dos itens sugeridos pela IA.
- Histórico de orçamentos.
- Geração de PDF.
- Compartilhamento nativo.

Autenticação, assinaturas, pagamentos, gestão de múltiplas empresas, PostgreSQL,
Redis e infraestrutura complexa ficam fora do MVP. Entrada por áudio e por
imagem são evoluções opcionais.

## Identificação

- **Projeto** — OrçaFácil AI
- **Desenvolvedor** — Cleverson Tiago Ramos
- **Instituição** — UTFPR
- **Curso** — Pós-graduação em Desenvolvimento Mobile
- **Idioma da documentação** — Português brasileiro

## Objetivo

Desenvolver um aplicativo mobile para criar, gerenciar e compartilhar
orçamentos profissionais. A Inteligência Artificial deve interpretar
solicitações em linguagem natural e auxiliar na composição dos orçamentos.

## Governança

- Esta constituição orienta todas as especificações e decisões técnicas e
  prevalece sobre as orientações genéricas dos templates do projeto.
- A revisão de especificações, planos e tarefas deve verificar a conformidade
  com os princípios. Violações devem ser corrigidas antes da implementação ou
  tratadas por uma emenda aprovada. A etapa Converge deve verificar os critérios
  de aceite e as evidências das validações aplicáveis.
- Toda emenda deve registrar motivação, princípios afetados e impacto nos
  artefatos dependentes. O responsável pelo projeto deve aprovar a alteração,
  que deve ser documentada no histórico de versões e acompanhada da atualização
  dos artefatos afetados.
- O versionamento segue SemVer. MAJOR indica remoção ou redefinição incompatível
  de princípios. MINOR indica novo princípio ou ampliação substancial de regras.
  PATCH indica correções ou esclarecimentos sem alteração das obrigações.
- As decisões técnicas devem priorizar a demonstração prática dos conceitos
  acadêmicos de IA, preservando a funcionalidade e a simplicidade do aplicativo.

**Versão**: 1.0.0 | **Ratificada em**: 2026-12-11 | **Última alteração**: 2026-12-11
