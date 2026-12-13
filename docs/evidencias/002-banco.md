# SQLite v2 — evidências de host em 13/12/2026

Esta rodada usou Node.js 24.24.0 e arquivos SQLite temporários sintéticos. A migração é executada na abertura, dentro de uma transação, sem recriar tabelas v1. Nenhum arquivo pessoal foi usado como massa de ensaio.

| Tarefas | Ensaio e resultado observado |
|---|---|
| T003 e T004 | A fixture independente `tests/fixtures/orcamentos-v1.sql` abriu com versão 1. A leitura em nova conexão recuperou o preço antigo de 2.500 centavos, apesar do catálogo de 3.000. A massa inclui confirmações de 84.750 e 1.002 centavos, datas com precisões diferentes, cinco itens, dois repetidos e uma linha consolidada com origens. |
| T005, T008 e T010 | A verificação incremental falhou antes da implementação. Com a v2, a inserção de falha na criação do índice desfez o acréscimo da coluna. A nova tentativa conservou todos os campos antigos, inclusive as origens. Versão futura e estruturas mutiladas v1 e v2 foram recusadas. A conexão de escrita com chaves estrangeiras ativas rejeitou a criação de órfão. |
| T006, T011 e T012 | O ensaio de origem falhou antes da implementação. A nova gravação rejeitou origem ausente e total incoerente. O erro provocado na segunda linha desfez também o cabeçalho. A repetição com o mesmo conteúdo, inclusive concorrente, preservou apenas uma confirmação. A reutilização do ID com conteúdo divergente falhou. A leitura recusou um booleano inválido e alteração indevida do total. |
| T015 | O executor de desenvolvimento `/__testes-sqlite?executar=1` recebeu os cenários portáveis em arquivo descartável isolado, com reabertura. Essa rota sem parâmetro de mock não solicita interpretação. O resultado nativo deve ser registrado separadamente por plataforma. |

## Comandos observados

- `node --test tests/unit/gestao.test.ts` — 5 de 5 aprovados.
- `node --test tests/unit/{gestao,historico,painel,sqlite-host,confirmacao-manual}.test.ts` no zsh — 13 de 13 aprovados, incluindo a confirmação manual de R$ 847,50 reaberta e a consulta dos indicadores.
- `node_modules/.bin/tsc --project tests/tsconfig.json` e ESLint direcionado aos arquivos do banco e cenários portáveis passaram. O resultado consolidado das validações da aplicação pertence ao aceite geral.

As asserções e os dados de teste estão em [gestao.test.ts](../../tests/unit/gestao.test.ts), [migracao-v2.test.ts](../../tests/integration/migracao-v2.test.ts) e [gravacao-origem.test.ts](../../tests/integration/gravacao-origem.test.ts).
