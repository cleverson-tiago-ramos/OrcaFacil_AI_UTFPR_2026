# Modelo de dados — Orçamento Inteligente

## Entidades persistidas no SQLite

| Entidade | Campos essenciais e invariantes |
|---|---|
| Serviço | `id` estável, nome, descrição, `codigoUnidade`, aceitaFrações, indicador explícito de gratuidade e preçoUnitárioCentavos inteiro obrigatório. Zero exige gratuidade explícita e serviço gratuito exige preço zero. Dados necessários para novas associações. |
| Unidade de cobrança | Campo canônico `codigo`, enum de domínio `un`, `m`, `m²`, `m³`, `h`, `diária`, `kg`, `L`, `serviço`. Sinônimos textuais podem ser normalizados para o mesmo código. Unidades diferentes não são convertidas. |
| Orçamento | `id` gerado localmente para uma confirmação, data da confirmação e totalCentavos inteiro. Só existe na persistência após confirmação bem-sucedida. |
| Item de orçamento | `id`, `orcamentoId`, ordem, quantidade decimal canônica, subtotalCentavos inteiro, indicação de unidade assumida, contexto relevante, snapshot operacional e snapshots de origem quando consolidados. Relação N:1 com orçamento. |
| Service Snapshot | Identificador, nome, descrição, `codigoUnidade`, aceitaFrações e preçoUnitárioCentavos e indicação de gratuidade. Campos imutáveis para a associação, copiados juntos do SQLite. Incluído no item persistido, sem vínculo referencial obrigatório ao serviço atual. |

Usar tabelas de serviço, orçamento e itens. Armazenar o snapshot operacional em colunas do item e proveniência de consolidação em JSON validado, se houver. Chave estrangeira entre item e orçamento, sem exclusão em cascata do catálogo para orçamentos. Ler o catálogo atual no momento da associação ou substituição. Finalizar em transação exclusiva com ID único para que repetir uma confirmação após resultado incerto não duplique registros. O texto integral da solicitação fica no estado da tela e não integra o orçamento salvo.

## Estruturas transitórias

| Estrutura | Conteúdo |
|---|---|
| Solicitação | Texto original na tela e versão minimizada enviada à API, mapa local de intervalos íntegros e identificador da tentativa ativa vinculado à tela. |
| Ocorrência extraída | Identificador gerado pela aplicação, ordem, expressão solicitada, trecho e intervalos verificáveis, quantidade, unidade explícita ou estados de ausência e ambiguidade, contexto quando informado. Ocorrências repetidas mantêm identidade própria. |
| Correspondência semântica | Identificador da ocorrência, estado `inequivoca`, `ambigua` ou `inexistente`, candidatos do catálogo enviado e, para diagnóstico sem conteúdo, regra aplicada. Escore interno não determina preço nem é necessário à revisão. |
| Pendência | Códigos para correspondência ausente ou ambígua, quantidade ausente, inválida ou ambígua, unidade ausente ainda sem aplicação do catálogo, ambígua ou incompatível, ou operação fora dos limites. Um item pode ter múltiplas pendências. |
| Proposta em revisão | `itens`, `totalParcialCentavos`, `totalCentavos` e `estadoConfirmacaoHumana`. Em memória até finalização ou descarte. |

## Campos canônicos e fronteira REST

| Campo | Semântica |
|---|---|
| `Unidade de cobrança.codigo` | Código canônico da unidade. `Serviço.codigoUnidade` e `Service Snapshot.codigoUnidade` usam o mesmo domínio. |
| `Proposta em revisão.itens` | Itens locais válidos ou pendentes, vinculados aos snapshots quando associados. |
| `Proposta em revisão.totalParcialCentavos` | Soma dos subtotais válidos enquanto houver pendências. Não representa o valor final do orçamento. |
| `Proposta em revisão.totalCentavos` | Total geral dos subtotais arredondados quando houver itens válidos e nenhuma pendência. O total aprovado é persistido em `Orçamento.totalCentavos`. |
| `Proposta em revisão.estadoConfirmacaoHumana` | Indica se os valores atuais foram confirmados explicitamente pela pessoa. Uma edição exige nova confirmação para gravar. |

A REST envia `unidadeSolicitada` e `estadoUnidade` como evidências da solicitação. `codigoUnidade` é dado local do catálogo e do snapshot, inclusive quando assumido. Itens revisados, totais e confirmação pertencem ao domínio local. Nenhum desses campos é adicionado ao payload público.

## Regras e estados

- Transições da tela são edição → geração → revisão ou erro recuperável. Erro retorna ao estado editável com texto intacto. A confirmação válida leva à gravação e, após sucesso, à finalização. Uma mudança na proposta exige confirmação sobre os valores atualizados.
- Cancelamento, prazo expirado, descarte ou substituição invalida a tentativa antes de liberar a tela. Só a resposta da tentativa atual de uma tela aberta altera a proposta.
- Unidade ausente com quantidade explícita válida e associação inequívoca usa a unidade do snapshot e indica a origem. Unidade incompatível deixa pendência. Alterar quantidade, unidade ou serviço reexecuta a validação. Alterações e exclusões no catálogo não alteram snapshots existentes.
- Quantidade usa texto decimal positivo canônico, sem expoente, sem separadores de milhar e sem zeros fracionários redundantes. Normalizar a vírgula de entrada em pt-BR antes de validar. O estado da ocorrência preserva ausência, ambiguidade e invalidez. Frações só se o snapshot autorizar.
- Multiplicar o preço em centavos pela mantissa decimal usando `BigInt`. Dividir por 10 elevado à escala da quantidade e incrementar o quociente quando duas vezes o resto alcançar ou exceder o divisor. Somar os subtotais arredondados com `BigInt`.
- Quantidade válida de 0,000001 a 999.999.999,999999, com até seis casas fracionárias significativas após normalizar zeros à direita. Preço, subtotal e total devem caber entre 0 e 9.007.199.254.740.991 centavos, limite exato seguro de JavaScript inferior ao máximo do SQLite inteiro de 64 bits. Validar os limites antes de converter para número ou vincular ao SQLite. Preço unitário nulo, negativo ou maior que o limite é inválido. Zero sem gratuidade explícita é inválido. Subtotal arredondado para zero em serviço pago continua sendo subtotal, não muda o preço nem a gratuidade.
- Rejeitar associação, edição, consolidação ou confirmação que exceda limites de quantidade, subtotal ou soma. Preservar o último estado válido, indicar a origem do erro e impedir confirmação enquanto a edição estiver inválida. Corrigir a entrada ou cancelar a operação rejeitada restaura a possibilidade de confirmação quando não houver outras pendências.
- Consolidar somente itens sem pendências com mesmo ID do serviço, unidade, preço e permissão de fracionamento capturados. Somar quantidades com precisão e revalidar limites. Preservar contextos e snapshots de origem. Usar o snapshot do primeiro item na ordem como referência operacional, pois os campos que afetam cálculo e validação são iguais.
- O resumo parcial soma apenas itens válidos. O total confirmado soma subtotais arredondados. Exemplo de regressão. Duas linhas de 0,5 a R$ 10,01 totalizam R$ 10,02. Uma linha consolidada de quantidade 1 totaliza R$ 10,01.
