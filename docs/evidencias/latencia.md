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

## 13/12/2026 · T051 · prompt v2

Medições no host, com acesso externo pela rede do ambiente de desenvolvimento. Não houve aferição independente de estabilidade da rede. O pedido foi “Pintar 2,5 m² na cozinha” e o catálogo continha um serviço de pintura de parede interna. Sem associação automática. Prazos de 5 s para extração, 7 s para recuperação e 12 s globais. Uma tentativa por operação no SDK.

| Cache | Planejadas | Tentativas | Sucessos | p95 parcial | Falhas do serviço |
|---|---:|---:|---:|---:|---|
| [Aquecido](gemini-v2/aquecido.json) | 20 | 10 | 5 | 2.218 ms | 5 TEMPO_LIMITE |
| [Frio](gemini-v2/frio.json) | 20 | 8 | 2 | 3.699 ms | 4 IA_INDISPONIVEL e 2 TEMPO_LIMITE |

Cada lote foi iniciado uma vez e encerrou após três falhas consecutivas. O aquecido usou uma preparação fora da amostra e reutilizou o cache. O frio criou uma instância por tentativa. Medição na fronteira do serviço, sem interface. O p95 é a posição superior de 0,95 × número de sucessos em ordem crescente. Com tão poucos sucessos equivale ao máximo observado. A meta de 8 s permanece sem comprovação e T051 segue aberta. Não combinar as amostras com versões anteriores.

No lote aquecido o observador do SDK registrou quatro prazos até a emissão do relatório, enquanto o serviço já tinha encerrado cinco tentativas por prazo. A rejeição assíncrona do SDK pode ocorrer após a corrida do serviço. Preservamos o arquivo original e corrigimos a instrumentação para registrar o sinal imediatamente, com teste local de contagem única. No frio as quatro indisponibilidades correspondem a quatro HTTP 503 na geração.

Comandos independentes para uma próxima janela estável, mediante quota disponível.

```sh
RUN_REAL_TESTS=1 npm --prefix backend run medir:latencia -- aquecido
RUN_REAL_TESTS=1 npm --prefix backend run medir:latencia -- frio
```
