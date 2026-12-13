import type { Servico } from './catalogo.ts';
import type { ItemRevisao } from './revisao.ts';
import { capturarServico } from './service-snapshot.ts';

export function iniciarItemManual(id: string, servico: Servico): ItemRevisao {
  const snapshot = capturarServico(servico);
  return {
    id, snapshot, quantidade: '1', unidade: snapshot.codigoUnidade,
    unidadeInformada: false, unidadeAmbigua: false, unidadeAssumida: false,
    candidatos: [], origens: [], trecho: '', contexto: null,
  };
}

export function mesmoServico(exibido: Servico, atual: Servico | null): atual is Servico {
  return !!atual && exibido.id === atual.id && exibido.nome === atual.nome &&
    exibido.descricao === atual.descricao && exibido.precoCentavos === atual.precoCentavos &&
    exibido.codigoUnidade === atual.codigoUnidade && exibido.gratuito === atual.gratuito &&
    exibido.aceitaFracoes === atual.aceitaFracoes;
}
