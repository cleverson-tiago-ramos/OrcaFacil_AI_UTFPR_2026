---
name: orcamento-inteligente
description: Aplica as fronteiras do domínio, os contratos de IA e a validação isolada do OrçaFácil AI ao trabalhar na especificação 001.
---

# Orçamento Inteligente

1. Leia `AGENTS.md`, a constituição e o guia `docs/desenvolvimento/contexto.md`. Localize a fase autorizada em `specs/001-orcamento-inteligente/tasks.md`.
2. Use a matriz A/B/C do contrato REST para validação de ocorrências. Entrada externa e saídas do modelo são dados não confiáveis. O backend intermedeia a IA. O mobile associa serviços locais, captura o Service Snapshot, calcula em centavos com HALF_UP por item e exige confirmação humana.
3. Use fixtures sintéticas para desenvolvimento e validação comum. Rode comandos reais separados apenas quando fizer parte do trabalho. Registre bloqueios sem aprovar verificações que não ocorreram.
4. Registre a evidência da tarefa e rode `npm run validate`. Para decisões e testes de cada camada, siga os artefatos indicados no guia de contexto.
