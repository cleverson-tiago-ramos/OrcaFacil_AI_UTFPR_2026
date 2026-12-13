# Calibração da correspondência — 12/12/2026

Foram preparados 14 pedidos para ajuste e 16 para aceitação, em conjuntos separados. As primeiras execuções não concluíram a medição. O diagnóstico sanitizado registrou **HTTP 503** do provedor. Associação automática segue desabilitada e a alternativa manual foi validada com o modo simulado.

A aprovação requer zero associações incorretas e cobertura mínima de 80% das ocorrências inequívocas no conjunto de aceitação completo. Para repetir com credencial, execute `RUN_REAL_TESTS=1 npm --prefix backend run calibrar`. O script registra falhas separadamente e mantém a associação desligada quando o conjunto não está completo.

## Última execução

| Conjunto | Processados pelo pipeline | Falhas HTTP 429 |
|---|---:|---:|
| Ajuste Few-Shot | 5 de 14 | 6 |
| Aceitação Few-Shot | 16 de 16 | 0 |
| Comparação Zero-Shot | 4 de 16 | 4 |

O ajuste parcial não produziu parâmetros aprovados. Na aceitação houve zero associações automáticas incorretas e **0% de cobertura automática** com os parâmetros avaliados. A calibração foi marcada como reprovada e a associação automática continua desligada. A execução deve ser repetida com quota suficiente e conjunto de ajuste completo.

## Revalidação após a configuração da credencial

| Conjunto | Processados | HTTP 429 |
|---|---:|---:|
| Ajuste Few-Shot | 13 de 14 | 1 |
| Aceitação Few-Shot | 6 de 16 | 3 |
| Comparação Zero-Shot | 0 de 16 | 3 |

O ensaio parcial observou 20% de cobertura automática e zero associações incorretas nos casos processados da aceitação. O conjunto incompleto e a cobertura abaixo de 80% mantêm a calibração reprovada. A seleção manual permanece disponível.

## 13/12/2026 · T050 · prompt v2

O ensaio real usou as fixtures originais de 14 pedidos de ajuste e 16 de aceitação. O plano manteve os 14 de ajuste em Few-Shot e congelou o conjunto independente. A comparação passa a alternar Few-Shot e Zero-Shot por pedido de aceitação, sem mudar os rótulos. Catálogo e consultas idênticos reutilizam rankings na mesma execução. A decisão continua condicionada à execução completa e ao limite de erros e cobertura da especificação.

| Etapa | Resultado real |
|---|---|
| Ajuste Few-Shot | 5 gerações iniciadas, 1 caso processado, 1 HTTP 503 na geração e 3 expirações de prazo |
| Recuperação do caso 2 | 2 embeddings, escore 0,798966 para s1, correspondente ao rótulo |
| Aceitação independente | Nenhum dos 16 pedidos executado após três falhas consecutivas |
| Controle independente | Nenhum par medido no conjunto de aceitação |

O único caso processado foi inequívoco. A busca exploratória sobre esse caso produziu piso 0,1, limiar 0,5 e margem 0,03. Não há estimativa válida de precisão ou cobertura na aceitação. Os zeros no relatório representam contadores vazios. A configuração gravada tem `aprovado=false`. A versão do prompt impede reutilizar aprovação anterior.

### Comparação exploratória separada

O caso 2 de ajuste, “Instalar 3 tomadas”, permitiu comparar a extração sem repetir o Few-Shot ou recalcular os vetores. No Few-Shot, a resposta passou pelo Zod, evidências e número esperado de ocorrências. Uma consulta Zero-Shot adicional foi rejeitada no Zod. O diagnóstico disponível nessa chamada não identifica o campo exato. O par de ajuste não entra no aceite. Não é possível inferir superioridade geral com um caso.

[Relatório bruto sanitizado](gemini-v2/calibracao.json) · [Ordem das tentativas](gemini-v2/progresso.jsonl) · [Controle exploratório](gemini-v2/zero.json)

T050 permanece aberta. Repetir o protocolo completo somente em janela estável, com quota disponível. Sem aprovação, apresentar a revisão humana e a escolha manual conforme o [roteiro](demonstracao.md).
