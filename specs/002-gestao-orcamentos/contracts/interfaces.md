# Contratos internos da gestão de orçamentos

[Plano](../plan.md) · [Dados e estados](../data-model.md) · [Aceite](../quickstart.md)

Assinaturas conceituais para TypeScript estrito. Não há nova API HTTP. O [contrato REST da 001](../../001-orcamento-inteligente/contracts/orcamento-inteligente.md) permanece inalterado.

## Revisão e persistência

| Operação | Entrada | Saída e responsabilidade |
|---|---|---|
| iniciarItemManual | ID novo de linha e serviço vigente validado | ItemRevisao com quantidade “1”, unidade de cobrança, evidência textual ausente, sem candidatos e snapshot capturado. Usar o nome para o rótulo visual. Não construir resposta simulada de IA. |
| revisar | Itens e ação de edição, remoção ou seleção | Reutilizar associar, reincluir, analisarItem e analisarProposta. Retornar pendências por item, subtotal, parcial ou total e podeConfirmar. A unidade manual é fixa para o serviço. |
| confirmar | Origem obrigatória, itens revisados, autorização humana e identidade da tentativa | Chamar prepararConfirmacao após aceite explícito, preservar o tipo derivado de confirmação da 001 e exigir origem no envelope de escrita. Sem aceite, nenhuma gravação. |
| gravarOrcamento | ConexaoSql e confirmação com origem | Sucesso com ID após commit ou repetição idêntica. Em erro distinguir conflito, validação e falha local. Adaptar os chamadores da 001 e fixtures para origem explícita sem enfraquecer asserções. |
| transação de escrita | Operação sobre ExecutorSql | Uma conexão isolada com FK verificadas e rollback integral. Encapsular o ciclo no adaptador SQLite. O domínio não conhece conexões. |

O botão de confirmação bloqueia novos toques enquanto o diálogo ou a gravação estiver ativo. Cancelamento devolve a revisão. O ID e o instante de uma tentativa confirmada ficam em memória até sucesso, edição ou descarte. A origem é definida pela rota de criação, nunca por um parâmetro editável.

## Leituras e navegação

- `Resumo` contém id, confirmadoEm, origem e totalCentavos. `Detalhe` acrescenta itens imutáveis na ordem salva. `Filtro` admite texto, origem, início e fim locais opcionais. “Todas” omite origem.
- `listarHistorico(filtro)` retorna resumos únicos ordenados. Lista vazia é sucesso. `obterDetalhe(id)` retorna detalhe ou ausência explícita. `lerPainel()` retorna quantidadeOrcamentos, quantidadeServicos, recentes e valorOrcado em centavos ou estado foraDoLimite.
- Validar parâmetros de rota e entradas do banco com Zod. Diferenciar carregando, pronto, vazio, sem resultados e erro. Manter filtros na tela de histórico ao empilhar detalhe. Erro de atualização não substitui dados por zeros.
- A pilha existente liga `/` a `/orcamento-inteligente`, `/orcamento/manual`, `/servicos` e `/orcamento/historico`. Recentes e histórico abrem `/orcamento/[id]` com o ID completo como único dado de negócio na rota. Após salvar, oferecer o detalhe sem reativar a revisão salva ao voltar. Não transportar itens ou HTML pela URL.
- Restaurar posição e foco ao voltar. No cadastro iniciado pelo manual, retornar ao mesmo rascunho em memória e atualizar o catálogo. Não perder alterações em gesto, botão físico ou cabeçalho. Anunciar o resultado ou o erro em português.

## PDF, visualizador e compartilhamento

1. `emitirPdf(id, instanteEmissao)` lê a confirmação. Projetar somente marca, ID, datas e, por item, nome, quantidade, unidade, preço, subtotal e total geral. Não incluir prompt, contexto, candidatos, descrições internas ou caminhos. Gerar datas locais DD/MM/AAAA e formatar via domínio sem recalcular preços.
2. `montarHtml(documento)` produz documento UTF-8 com doctype, CSS local e estrutura fixa. Inserir valores externos apenas em nós de texto. Escapar & antes de <, >, aspas duplas e simples, uma única vez. Não aceitar HTML, CSS, URL ou scripts vindos dos dados. Sem fontes, imagens ou chamadas remotas.
3. Compor seções A4 retrato com largura de colunas fixa, quebra de palavras longas, números alinhados à direita e linhas indivisíveis. Estimar altura conservadora pelo número de linhas de texto em cada coluna, incluindo valores grandes e ID. Descontar margens, cabeçalho e rodapé. Reservar o bloco de total junto ao último item, movendo-o com a linha se necessário. Numerar seções, repetir ID e títulos, aplicar quebra forçada apenas entre folhas. Testar os limites de uma linha a mais ou a menos. Não truncar para ajustar.
4. `Print.printToFileAsync` recebe somente HTML autocontido com dimensões 595 × 842 a 72 ppi e CSS de página A4. Evitar margens duplicadas entre estilo e opções nativas. O resultado interno associa id, instanteEmissao e URI do cache. Validar arquivo existente, legível e não vazio. Contagem informada é diagnóstico auxiliar. Examinar as folhas físicas no aceite.
5. `abrirPdf` e `compartilharPdf` conferem que a URI pertence ao ID ativo. Se o arquivo sumiu, gerar novamente para aquele ID. Descartar resultado atrasado de outro detalhe e bloquear ações concorrentes. “Reemitir” sempre gera novo documento com data atual. Não persistir URI no orçamento nem apagar o arquivo enquanto o sistema puder consumi-lo.
6. Para abrir, verificar `File.canPreview` e chamar `File.preview` com application/pdf. Para compartilhar, consultar `Sharing.isAvailableAsync` e chamar `Sharing.shareAsync` com URI local, MIME application/pdf e UTI com.adobe.pdf. Usar âncora no iPad quando aplicável. Somente o toque em compartilhar abre o seletor.

| Condição | Resposta na tela |
|---|---|
| Registro ausente ou inválido | Identificar indisponibilidade e oferecer retorno. Impedir emissão e compartilhamento sem modificar registros. |
| Geração falhou ou arquivo ilegível | “Não foi possível gerar o PDF.” Oferecer repetir sem usar arquivo anterior como substituto. |
| Sem visualizador | Informar a limitação e manter a opção de compartilhar se disponível. |
| Compartilhamento indisponível ou falha ao abrir | Manter detalhe, explicar a falha, liberar nova tentativa e preservar a abertura local. |
| Retorno normal, cancelamento ou resultado desconhecido | Voltar ao detalhe e focar a ação de origem. Não exibir confirmação de entrega nem alterar indicadores. |
