import { analisarItem, analisarProposta, type ItemRevisao } from './revisao.ts';

export function prepararConfirmacao(id: string, itens: ItemRevisao[], confirmado: boolean, agora = new Date()) {
  const proposta = analisarProposta(itens, confirmado);
  if (proposta.estadoConfirmacaoHumana !== 'confirmada' || proposta.totalCentavos === null) {
    throw new Error('Revise os itens e confirme os valores antes de salvar.');
  }
  return {
    id, confirmadoEm: agora.toISOString(), totalCentavos: proposta.totalCentavos,
    itens: itens.map((item, ordem) => {
      const analise = analisarItem(item);
      if (!item.snapshot || analise.quantidade === null || analise.subtotalCentavos === null) throw new Error('Item inválido.');
      return {
        id: item.id, ordem, quantidade: analise.quantidade, subtotalCentavos: analise.subtotalCentavos,
        snapshot: item.snapshot, contexto: item.contexto, unidadeAssumida: item.unidadeAssumida, origens: item.origens,
      };
    }),
  };
}

export type OrcamentoConfirmado = ReturnType<typeof prepararConfirmacao>;
