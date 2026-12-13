# Latência real — 12/12/2026

Medida no host na fronteira do serviço, com um pedido sintético e um serviço de catálogo. O cache frio usou instâncias novas de recuperação e o aquecido reutilizou a mesma instância. Associação automática desabilitada.

| Cache | Tentativas | Sucessos | p95 dos sucessos | Falhas |
|---|---:|---:|---:|---|
| Frio | 20 | 19 | 2.244 ms | 1 resposta inválida |
| Aquecido, primeira tentativa | 3 | 0 | Sem amostra | 3 indisponibilidades consecutivas |
| Aquecido, reensaio | 15 | 10 | 1.877 ms | 1 resposta inválida, 1 timeout e 3 indisponibilidades |

O ensaio repetido após a normalização decimal recuperou a medição a frio. O protocolo interrompeu o cache aquecido após três falhas consecutivas. O p95 parcial do reensaio aquecido ficou abaixo de 8 s, mas o lote não atingiu as 20 medições previstas. A meta aguarda evidência suficiente.

Reproduza com `RUN_REAL_TESTS=1 npm --prefix backend run medir:latencia`. É possível selecionar `-- frio` ou `-- aquecido`. O [guia](../../specs/001-orcamento-inteligente/quickstart.md#ensaio-integrado-com-gemini) descreve o protocolo.

## Revalidação após a configuração da credencial

| Cache | Tentativas | Sucessos | p95 dos sucessos | Falhas |
|---|---:|---:|---:|---|
| Frio | 20 | 20 | 2.423 ms | 0 |
| Aquecido, na mesma rodada | 7 | 4 | 1.690 ms, amostra parcial | 3 indisponibilidades |

A rodada fria completou a amostra planejada. A rodada aquecida encerrou após três falhas consecutivas.

| Cache | Tentativas | Sucessos | p95 dos sucessos | Falhas |
|---|---:|---:|---:|---|
| Aquecido, em rodada isolada | 20 | 13 | 1.826 ms, amostra parcial | 4 indisponibilidades e 3 respostas inválidas |

A meta de latência ficou abaixo de 8 s entre os sucessos, mas o comando encerrou com falha porque sete das vinte chamadas não concluíram com resultado válido. T051 permanece aberta.
