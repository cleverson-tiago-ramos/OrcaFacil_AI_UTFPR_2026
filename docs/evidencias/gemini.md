# Integração Gemini real — 12/12/2026

`RUN_REAL_TESTS=1 npm --prefix backend run test:real` passou em **1 de 1 teste** após o ajuste de compatibilidade com o schema do provedor. O pedido sintético `Pintar 2 m²` retornou uma ocorrência com quantidade 2, e o caminho de recuperação usou embeddings reais de 768 dimensões.

O primeiro ensaio registrou HTTP 400 para o schema enviado. Foram removidos os limites de arrays do schema do provedor e simplificados os tipos anuláveis. Os limites, comprimentos das faixas e a verificação semântica continuam sob validação estrita no código. Esse ensaio valida o caminho de interpretação e não aprova a associação automática.

O ensaio foi repetido com `Pintar 2,5 m² na cozinha` e passou em **1 de 1** após normalizar a vírgula para o formato decimal do contrato. O resultado preservou o trecho literal e verificou 2,5 contra a evidência do pedido.

## 13/12/2026 · Diagnóstico e demonstração

Uma sondagem do prompt v1 com pintura de 2,5 m², instalação de 3 tomadas e assentamento de 10 m² de piso terminou em AbortError no prazo de geração de 5 s. Essa tentativa não confirmou o fluxo real com três serviços. Os demais ensaios usaram o prompt v2, gemini-3.5-flash-lite e gemini-embedding-2. A chave permaneceu no ambiente do backend.

| Sinal do serviço | Causa distinguível | Evidência desta rodada |
|---|---|---|
| 502 RESPOSTA_IA_INVALIDA | Término incompleto, JSON, schema, evidências ou vetor inválido | O controle Zero-Shot isolado chegou ao Zod e falhou. Um teste local reproduziu o mapeamento para 502. |
| 503 IA_INDISPONIVEL | Exceção do SDK, transporte ou HTTP do provedor | HTTP 503 real na geração da calibração. O teste local também simula 429 externo. Sem 429 observado nesta rodada. |
| 504 TEMPO_LIMITE | Cancelamento ou prazo do serviço | A sondagem e os lotes tiveram expirações. |

Não há rastros suficientes para atribuir uma causa específica a cada erro histórico. Os códigos públicos foram preservados. A instrumentação dos ensaios registra apenas contagens, etapa, status, campos previstos no schema e motivos categóricos. Os nomes de campos foram incluídos após a comparação exploratória. Não se registram chaves, texto enviado, resposta bruta ou mensagens do SDK.

### Sequência para apresentação acadêmica

1. **Prompt Engineering** — Abrir o [Prompt Builder](../../backend/src/ia/prompt-builder.ts). Mostrar o papel do extrator, a separação do pedido em JSON e o exemplo completo que acompanha apenas o Few-Shot. Demonstrar os intervalos UTF-16 com “Lixar 2,5 m² de madeira”.
2. **Structured Output** — Mostrar o [schema do provedor e o Zod](../../backend/src/ia/structured-output.ts). JSON válido ainda pode falhar na estrutura, nas posições ou na correspondência literal. O formato enviado ao SDK continua compatível com o ensaio anterior.
3. **Guardrails** — No [validador](../../backend/src/validation/evidencias.ts), mostrar que 2,50 e 2.50 convergem para 2.5. Atribuir apenas o 2 de 2,5 é rejeitado. O backend exige a grafia literal da unidade. A revisão usa a tabela local de grafias equivalentes, sem conversão de medida. Valores e preços do orçamento continuam sob controle do domínio financeiro.
4. **Embeddings e RAG** — Mostrar a [recuperação](../../backend/src/services/recuperacao.ts) com vetores de 768 dimensões, similaridade de cosseno, cache de catálogo e candidatos locais. Neste projeto a recuperação contextualiza a revisão após a extração. Não há segunda geração para escolher serviço ou preço. O [resultado real](calibracao.md) mostra um ranking com s1.
5. **Human-in-the-Loop** — Mostrar a seleção humana dos candidatos, revisão e confirmação. Se o provedor estiver instável, identificar explicitamente o backend simulado e usar os relatórios reais salvos para explicar as limitações. Evitar novas chamadas durante a apresentação.

[Calibração e comparação](calibracao.md) · [Tempos observados](latencia.md)

### Controle de uso

| Operação | Gerações iniciadas | Embeddings iniciados |
|---|---:|---:|
| Sondagem inicial v1 | 1 | 0 |
| Aquecido com preparação | 11 | 7 |
| Ajuste Few-Shot | 5 | 2 |
| Controle Zero-Shot isolado | 1 | 0 |
| Frio | 8 | 4 |
| **Total** | **26** | **13** |

Contagem de operações iniciadas pelo cliente, incluindo cancelamentos. O saldo de quota e o faturamento do provedor não foram medidos. Sem novas tentativas automáticas.
