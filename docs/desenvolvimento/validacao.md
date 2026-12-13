# Validação local

Use Node.js 24. Na raiz e em `backend/`, execute `npm ci` a partir dos lockfiles. Rode `npm run validate` na raiz para executar ESLint, TypeScript, as suítes comuns dos dois projetos e `git diff --check HEAD`. A validação termina com erro se uma etapa falhar.

- Na raiz, `npm test` executa testes TypeScript de host em `tests/unit/` e a lista explícita de integração de cliente.
- No backend, `npm test` executa somente `backend/tests/unit/` e `backend/tests/contract/`. A suíte atual verifica a inicialização local por loopback, sem chegar ao Gemini.
- Ensaios em `backend/tests/real/` exigem `npm run test:real` no backend, `RUN_REAL_TESTS=1` e uma chave local. A execução falha com mensagem de configuração ou de ausência de ensaios se os pré-requisitos faltarem.
- A suíte Expo SQLite pertence à fase de fundações e rodará no runtime Android e iOS. Ela tem procedimento próprio no [guia de validação](../../specs/001-orcamento-inteligente/quickstart.md).

O Git Hook versionado em `.githooks/pre-commit` delega a `npm run validate`. Em um clone local, instale-o com `git config --local core.hooksPath .githooks`. Para verificá-lo sem commit, execute `.githooks/pre-commit` na raiz. Se já existir um `core.hooksPath`, confira a integração antes de substituí-lo.
