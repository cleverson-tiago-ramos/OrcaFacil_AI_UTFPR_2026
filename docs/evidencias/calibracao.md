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
