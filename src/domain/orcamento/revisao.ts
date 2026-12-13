import type { Ocorrencia } from '../../services/interpretacoes-schema.ts';
import type { Unidade } from './catalogo.ts';
import { subtotal, total } from './financeiro.ts';
import { normalizarQuantidade } from './quantidade.ts';
import type { ServiceSnapshot } from './service-snapshot.ts';

export type ItemRevisao = {
  id: string;
  trecho: string;
  contexto: string | null;
  candidatos: string[];
  quantidade: string;
  unidade: string | null;
  unidadeAmbigua: boolean;
  unidadeInformada: boolean;
  unidadeAssumida: boolean;
  snapshot: ServiceSnapshot | null;
  origens: { contexto: string | null; snapshot: ServiceSnapshot }[];
};

const sinonimos: Record<string, Unidade> = {
  un: 'un', unidades: 'un', unidade: 'un', m: 'm', metro: 'm', metros: 'm',
  'm²': 'm²', m2: 'm²', 'metro quadrado': 'm²', 'metros quadrados': 'm²',
  'm³': 'm³', m3: 'm³', 'metro cúbico': 'm³', 'metros cúbicos': 'm³',
  h: 'h', hora: 'h', horas: 'h', diária: 'diária', diárias: 'diária',
  kg: 'kg', quilo: 'kg', quilos: 'kg', quilograma: 'kg', quilogramas: 'kg',
  l: 'L', litro: 'L', litros: 'L', serviço: 'serviço', serviços: 'serviço',
};

export function unidadeCanonica(valor: string | null): Unidade | null {
  const chave = valor?.trim().toLowerCase() ?? '';
  return Object.hasOwn(sinonimos, chave) ? sinonimos[chave] : null;
}

export function associar(item: ItemRevisao, snapshot: ServiceSnapshot): ItemRevisao {
  const podeAssumir = !item.unidadeAmbigua && (!item.unidade || item.unidadeAssumida);
  let valida = false;
  try { valida = snapshot.aceitaFracoes || !normalizarQuantidade(item.quantidade).includes('.'); } catch {}
  return {
    ...item, snapshot,
    unidade: podeAssumir ? valida ? snapshot.codigoUnidade : null : item.unidade,
    unidadeAssumida: podeAssumir && valida,
  };
}

export function reincluir(item: ItemRevisao): ItemRevisao {
  return {
    ...item,
    snapshot: null,
    unidade: item.unidadeAssumida ? null : item.unidade,
    unidadeAssumida: false,
  };
}

export function criarItem(o: Ocorrencia, candidatos: string[]): ItemRevisao {
  return {
    id: o.id, trecho: o.trecho, contexto: o.contexto, candidatos,
    quantidade: o.quantidade.valor ?? '', unidade: o.unidadeSolicitada,
    unidadeAmbigua: o.estadoUnidade === 'ambigua', unidadeInformada: o.estadoUnidade === 'explicita',
    unidadeAssumida: false, snapshot: null, origens: [],
  };
}

export function analisarItem(item: ItemRevisao): { pendencias: string[]; subtotalCentavos: number | null; quantidade: string | null } {
  const pendencias: string[] = [];
  const s = item.snapshot;
  let quantidade: string | null = null;
  if (!s) pendencias.push('Selecione um serviço do catálogo.');
  try {
    const normalizada = normalizarQuantidade(item.quantidade);
    if (normalizada.includes('.') && s && !s.aceitaFracoes) pendencias.push('O serviço não admite frações.');
    quantidade = normalizada;
  } catch { pendencias.push('Informe uma quantidade positiva e válida.'); }
  if (item.unidadeAmbigua || !item.unidade) pendencias.push('Informe a unidade.');
  else if (s && unidadeCanonica(item.unidade) !== s.codigoUnidade) pendencias.push('Unidade incompatível com o serviço.');
  let valor: number | null = null;
  if (!pendencias.length && s && quantidade) {
    try { valor = subtotal(s.precoCentavos, quantidade); }
    catch { pendencias.push('Subtotal acima do limite.'); }
  }
  return { pendencias, subtotalCentavos: valor, quantidade };
}

export function analisarProposta(itens: ItemRevisao[], confirmou = false) {
  const linhas = itens.map(analisarItem);
  const itensPendentes = linhas.filter(l => l.pendencias.length > 0).length;
  const pendente = !itens.length || itensPendentes > 0;
  try {
    const soma = total(linhas.flatMap(l => l.subtotalCentavos ?? []));
    return { itensPendentes, podeConfirmar: !pendente, totalParcialCentavos: pendente ? soma : null, totalCentavos: pendente ? null : soma,
      estadoConfirmacaoHumana: confirmou && !pendente ? 'confirmada' as const : 'aguardando' as const, erro: null };
  } catch {
    return { itensPendentes, podeConfirmar: false, totalParcialCentavos: null, totalCentavos: null, estadoConfirmacaoHumana: 'aguardando' as const, erro: 'Total acima do limite.' };
  }
}
