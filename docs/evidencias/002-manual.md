# Orçamento manual e confirmação compartilhada

13/12/2026 · T016–T022 · [Roteiro B–D](../../specs/002-gestao-orcamentos/quickstart.md)

## Ensaios no host

A primeira execução de `node --test tests/unit/*manual.test.ts` falhou por ausência dos módulos de item manual e confirmação. Após a implementação, os seis testes passaram com Node 24 e dados sintéticos. O roteiro de persistência usou arquivo SQLite temporário, sem transporte HTTP. O teste selecionou três serviços, confirmou, excluiu o catálogo, fechou a conexão e verificou uma única confirmação de origem manual em nova conexão.

| Serviço | Quantidade | Preço capturado | Subtotal |
|---|---:|---:|---:|
| Pintura | 2,5 m² | R$ 25,00 | R$ 62,50 |
| Tomada | 3 un | R$ 45,00 | R$ 135,00 |
| Piso | 10 m² | R$ 65,00 | R$ 650,00 |
| **Total** | | | **R$ 847,50** |

- **B** — Identidade única na gravação, cancelamento antes do aceite, diálogo repetido, duplo acionamento e bloqueio durante a gravação. O controlador foi exercitado sem interface nativa.
- **C** — Duas linhas de 0,5 × R$ 10,01 produziram R$ 5,01 cada e R$ 10,02 no total. Foram verificados gratuidade, preço zero inválido, precisão, fração proibida, parcial e limites de subtotal e soma.
- **D** — A quantidade 2 preservou o preço capturado de R$ 100,00 após reajuste. Nova inclusão usou R$ 120,00, com subtotais respectivos de R$ 200,00 e R$ 240,00. O controlador preservou ID e instante após falha sintética e descartou a tentativa após edição. O teste de falha usou a origem inteligente para conferir sua preservação no mesmo fluxo.

Regressão dirigida com 17 testes aprovados e nenhuma falha:

```sh
node --test tests/unit/{manual,confirmacao-manual,revisao,financeiro,consolidacao,catalogo}.test.ts tests/integration/{descarte-proposta,criacao-inteligente,recuperacao-geracao}.test.ts
```

Abertura do catálogo vazio, retorno ao orçamento, diálogos nativos, navegação após sucesso e acessibilidade exigem verificação separada em Android e iOS. Os resultados acima são do host. A integridade transacional e os testes de rollback da migração estão na trilha de banco.
