# Inventário inicial da Fase 1

Inventário de 12/12/2026, obtido com `node -v`, `npm -v`, `npm ls --depth=0` e inspeção do manifesto, lockfile, TypeScript e ESLint antes da instalação do backend.

| Item | Versão observada |
|---|---|
| Node.js / npm | 24.18.0 / 11.16.0 |
| Expo / React Native / React | 58.1.2 / 0.88.2 / 19.3.0 |
| Expo Router / SQLite | 58.0.35 / 58.0.18 |
| Expo Print / Sharing | 58.0.9 / 58.0.24 |
| Lucide React Native / Zod | 1.90.0 / 4.6.7 |
| TypeScript / ESLint / configuração Expo | 6.0.3 / 9.39.5 / 58.0.4 |

O mobile já tinha as dependências constitucionais, modo strict e configuração ESLint. O backend estava vazio. O contrato de interpretação já estava documentado na especificação 001. A Fase 1 prepara Express e ferramentas de desenvolvimento com lockfile próprio. Validação Zod de fronteira e integração do SDK Gemini serão instaladas no backend quando sua implementação exigir essas dependências.

Referências de compatibilidade. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) e [Express 5 com TypeScript](https://expressjs.com/en/5x/starter/installing/).


## Validação da configuração

- O backend recebeu Express 5.3.0 e ferramentas isoladas de desenvolvimento. Tipos Node 24.19.4, tipos Express 5.0.6, TypeScript 6.0.3, ESLint 9.39.5 e parser TypeScript 8.75.0. A raiz Expo manteve suas versões.
- `npm run validate` e o Git Hook passaram com uma sentinela temporária que falharia se `backend/tests/real/` fosse executada. O teste Express usou somente uma porta efêmera em loopback. A restrição local do ambiente exigiu permissão para abrir essa porta durante a verificação.
- Expo Doctor 1.21.9 passou em 19 de 20 verificações. O catálogo consultado pelo Doctor recomenda Expo 58.1.3, @expo/ui 58.1.2, Expo Router 58.1.0 e Expo SQLite 58.0.19. As versões locais coincidem com o manifesto de módulos do Expo 58.1.2 instalado. O diagnóstico offline concordou com esse manifesto e informa que sua verificação é limitada. Esta fase preservou o lockfile mobile.
