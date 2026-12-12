# Contrato REST v1 — Interpretação de orçamento

## POST /v1/orcamentos/interpretacoes

Recebe uma solicitação minimizada e uma projeção do catálogo local. Retorna ocorrências e referências semânticas. Não cria orçamentos, não atribui preços e não grava dados no catálogo. Cliente e servidor usam schemas Zod estritos e fixtures de contrato comuns. O ambiente de demonstração usa rede controlada ou HTTPS.

### Requisição

`Content-Type: application/json`. Corpo máximo de 128 KiB. Campos adicionais são inválidos.

| Campo | Regra |
|---|---|
| `solicitacao` | String de 1 a 2.000 caracteres após validar conteúdo além de espaços. Enviar apenas o texto necessário à interpretação. |
| `catalogo` | Array de 1 a 100 entradas. Catálogo vazio é interceptado no mobile e rejeitado defensivamente pela API. |
| `catalogo[].ref` | Identificador opaco de 1 a 36 caracteres ASCII alfanuméricos, hífen ou sublinhado, único no pedido. O mobile conserva o mapa para IDs locais apenas na tentativa ativa. |
| `catalogo[].nome` | String não vazia de até 100 caracteres. |
| `catalogo[].descricao` | String de até 300 caracteres, podendo ser vazia. Incluir apenas o conteúdo necessário a distinguir serviços. |

```json
{
  "solicitacao": "Pintar 2,5 m² na cozinha e revisar a tomada da sala",
  "catalogo": [
    {"ref": "s1", "nome": "Pintura interna", "descricao": "Pintura de parede"}
  ]
}
```

Preço, unidade de cobrança, permissão de fracionamento, snapshot, IDs locais e dados de cliente são tratados no dispositivo. O Gemini recebe a versão minimizada do texto para extração e apenas os textos necessários à recuperação na fase de embeddings. O backend não precisa enviar o mapa de referências ao Gemini.

### Resposta 200

```json
{
  "requisicaoId": "r1",
  "ocorrencias": [
    {
      "id": "o1",
      "servicoSolicitado": "Pintar",
      "trecho": "Pintar 2,5 m² na cozinha",
      "quantidade": {"estado": "explicita", "valor": "2.5"},
      "unidadeSolicitada": "m²",
      "estadoUnidade": "explicita",
      "contexto": "na cozinha",
      "evidencia": {"ocorrencia": [0, 24], "servico": [0, 6], "quantidade": [7, 10], "unidade": [11, 13], "contexto": [14, 24]},
      "correspondencia": {"estado": "inequivoca", "candidatos": ["s1"]}
    },
    {
      "id": "o2",
      "servicoSolicitado": "revisar a tomada",
      "trecho": "revisar a tomada da sala",
      "quantidade": {"estado": "ausente", "valor": null},
      "unidadeSolicitada": null,
      "estadoUnidade": "ausente",
      "contexto": "da sala",
      "evidencia": {"ocorrencia": [27, 51], "servico": [27, 43], "quantidade": null, "unidade": null, "contexto": [44, 51]},
      "correspondencia": {"estado": "inexistente", "candidatos": []}
    }
  ]
}
```

- `requisicaoId` é uma string opaca gerada pelo servidor. `ocorrencias` contém de 0 a 20 entradas, ordenadas como no texto. Cada `id` é gerado pela aplicação e único na resposta. Zero ocorrências é uma interpretação válida sem serviços reconhecíveis. A tela informa que precisa de uma solicitação mais clara e mantém o texto editável.
- `servicoSolicitado` e `trecho` são strings não vazias fundamentadas no pedido minimizado. `unidadeSolicitada` e `contexto` são strings não vazias tomadas do pedido ou `null`. As strings da ocorrência são limitadas ao tamanho do pedido. Solicitar até 21 ocorrências na extração interna para identificar o excesso sem devolver resultados parciais. A resposta interna de extração deve incluir posições do trecho e evidência do valor, validadas contra o texto, para distinguir repetições. A resposta pública inclui `evidencia` com intervalos verificáveis, conforme a matriz abaixo.
- `quantidade.estado` aceita `explicita`, `ausente`, `ambigua` ou `invalida`. `valor` é string decimal positiva canônica para `explicita` e `null` nos demais casos. A validade final da unidade e da fração depende do Service Snapshot local.
- `correspondencia.candidatos` contém referências únicas da mesma requisição, em ordem de relevância. `inequivoca` exige uma referência, `ambigua` de uma a três e `inexistente` nenhuma. Em ambiguidade, o mobile exibe opções de escolha e mantém a pendência sem preço. Em inexistência, oferece seleção manual ou remoção.
- Uma ocorrência válida com pendências é diferente de erro de estrutura. Uma resposta malformada, truncada ou incongruente é rejeitada integralmente. Duplicatas do pedido são ocorrências distintas e não devem ser fundidas. Valores financeiros e pontuação semântica ficam fora do contrato público.
- O cliente volta a consultar o SQLite antes da associação e usa o snapshot local na revisão. Se uma referência não estiver mais disponível ou os dados usados para matching tiverem mudado, mantém o item pendente para escolha manual.

### Classificação e evidência verificável

| Classe | Condições | Destino |
|---|---|---|
| A — Válida e completa | Zod aprova o documento. Ocorrência e serviço têm trechos verificáveis. Quantidade e unidade explícitas têm evidência no próprio trecho. | HTTP 200, associação e revisão humana. Uma incompatibilidade detectada pelo SQLite deixa o item pendente. |
| B — Válida com pendências | Esquema válido e ocorrência sustentada. Quantidade ausente, ambígua ou inválida, unidade ausente ou ambígua, ou associação inexistente ou incerta. Incompatibilidade explícita é apurada localmente. | HTTP 200, correção manual e finalização bloqueada enquanto houver pendências. A unidade ausente tem a exceção documentada em RF-011. |
| C — Inválida | JSON malformado, tipo incompatível, campo obrigatório ausente, afirmação sem evidência na própria ocorrência, referência fora do catálogo enviado, sobreposição de regras ou violação de segurança ou integridade. | Rejeição integral com 502 quando detectada no backend. Se detectada no cliente, descartar toda a resposta e apresentar erro equivalente. Preservar o texto, sem orçamento ou proposta parcial válida. |

- Validar entrada e saída com Zod estrito antes de usar qualquer sugestão. `estadoUnidade` é obrigatório e admite `explicita`, `ausente` ou `ambigua`. Somente `explicita` exige uma string em `unidadeSolicitada`. Os demais estados exigem `null`. `quantidade.valor` segue o discriminante já descrito. Unidade assumida do catálogo e incompatibilidade são estados locais. O provedor não define nenhum deles.
- Intervalos são pares inteiros de índices UTF-16 em `solicitacao`, com início inclusivo e fim exclusivo. Validar limites, ordenação e reprodução exata de `trecho`. Serviço, quantidade explícita, unidade explícita e contexto não nulo devem ter intervalo contido no da ocorrência. Os intervalos de campos nulos ficam nulos. Validar cobertura integral da ocorrência por sua evidência, posição distinta para repetições e ausência de duplicação do mesmo intervalo de serviço.
- Comparar a fatia do serviço e do contexto com o literal declarado. Para quantidade, converter a fatia com regras determinísticas de decimal pt-BR e números por extenso reconhecidos e comparar com o decimal canônico. Para unidade, usar tabela fechada de grafias equivalentes, sem conversão de medida. Quantidade ou unidade atribuída deve qualificar o serviço da ocorrência. Quando o vínculo for ambíguo, exigir estado de ambiguidade com valor nulo. Um valor repetido de outra ocorrência ou presente só em uma instrução, exemplo ou preço não comprova quantidade ou unidade.
- O mobile preserva o original e o mapa local entre a versão minimizada e o original. O backend valida as fatias do texto minimizado que recebeu. Antes da associação, o mobile confirma que as evidências remetem a trechos íntegros e equivalentes no original. Não aceitar intervalos em conteúdo substituído na minimização como evidência de afirmação explícita. Presença de um campo de evidência, sozinha, é insuficiente.
- Antes de extração ou embeddings, impedir chamadas quando a verificação de privacidade for inconclusiva. Solicitar revisão da origem do conteúdo sem incluir texto ou descrições no erro. Se a API já recebeu a solicitação e sua verificação estiver inconclusiva, responder 422. Com recuperação sem calibração aprovada, manter candidatos para escolha manual, sem estado inequívoco para associação automática.

### Erros

Forma única `{"requisicaoId":"r1","erro":{"codigo":"TEMPO_LIMITE"}}`. O aplicativo traduz códigos em mensagens em português brasileiro. Erros de conexão client-side são tratados mesmo sem resposta HTTP.

| HTTP | Código | Condição |
|---|---|---|
| 400 | `ENTRADA_INVALIDA` | JSON malformado ou campos inválidos, inclusive catálogo vazio. |
| 413 | `LIMITE_DE_CORPO` | Corpo excede 128 KiB. |
| 415 | `FORMATO_NAO_SUPORTADO` | O corpo não usa JSON. |
| 422 | `LIMITE_DE_OCORRENCIAS` | Pedido contém mais de 20 ocorrências verificáveis e deve ser dividido. |
| 422 | `REVISAO_PRIVACIDADE` | Filtragem inconclusiva. Nenhuma chamada ao provedor é iniciada. |
| 429 | `LIMITE_DE_REQUISICOES` | Limite por IP ou de concorrência do backend atingido. |
| 502 | `RESPOSTA_IA_INVALIDA` | Resultado do provedor viola o esquema, referências ou integridade semântica verificável. |
| 503 | `IA_INDISPONIVEL` | O provedor está inacessível, indisponível ou sem quota. |
| 504 | `TEMPO_LIMITE` | O processamento excedeu o prazo. |
| 500 | `ERRO_INTERNO` | Falha inesperada, com detalhes mantidos fora da resposta. |

Sem repetição automática. O mobile mantém o texto original enquanto a tela estiver aberta e permite nova tentativa explícita. Nenhuma falha produz proposta válida ou orçamento persistido.

## Paridade do modo de desenvolvimento

O Mock Provider é injetado no mesmo endpoint e passa pelas mesmas validações e encadeamento do modo real. A fixture é escolhida por lista fechada na configuração local do processo, sem parâmetro público e sem exigir chave. Os cenários inválidos simulam respostas do provedor rejeitadas pelo backend. O cliente recebe o envelope de erro do contrato. A inicialização simulada deve falhar em produção.

`unidadeSolicitada` e `estadoUnidade` são dados extraídos. Unidade de cobrança capturada, itens de revisão, totais e confirmação são computados localmente conforme os [campos canônicos](../data-model.md#campos-canônicos-e-fronteira-rest).
