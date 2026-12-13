# Regressão I · T043 · 13/12/2026

Retomada em `243d17e`, árvore inicialmente limpa. Node 24, SQLite local e servidor HTTP simulado. A validação detectou TS7022 durante a escrita do teste integrado. A coleção de detalhes recebeu o tipo explícito e a validação foi repetida.

- `npm run validate` passou em lint e tipos, 39 testes da aplicação e 13 do backend, zero falhas.
- `npx expo-doctor` passou nas 20 verificações. `git diff --check` sem erros.
- O teste REST local percorreu cliente, revisão e gravação única. O [aceite de três serviços](../../tests/integration/aceite-tres-servicos.ts) também exige origem inteligente após a associação humana e reabertura, exercitada no [iOS](002-ios.md).
- A [nova integração](../../tests/unit/gestao-integrada.test.ts) conferiu os snapshots de ambas as origens após alteração de preços, exclusão do catálogo e duas reaberturas. Conferiu também filtros, indicadores e HTML reemitido em duas datas.

Nenhuma chamada real ao Gemini. A interpretação usou somente mock local. A revisão obrigatória, os limites, o tratamento de respostas inválidas e a associação automática desativada foram preservados. Este resultado não certifica calibração ou latência reais.
