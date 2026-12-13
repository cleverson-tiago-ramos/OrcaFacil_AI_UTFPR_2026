import { somarQuantidades } from './quantidade.ts';
import { analisarItem, type ItemRevisao } from './revisao.ts';

export function consolidar(a: ItemRevisao, b: ItemRevisao): ItemRevisao {
  const s = a.snapshot, t = b.snapshot;
  if (a.id === b.id || !s || !t || analisarItem(a).pendencias.length || analisarItem(b).pendencias.length ||
    s.id !== t.id || s.codigoUnidade !== t.codigoUnidade || s.precoCentavos !== t.precoCentavos ||
    s.aceitaFracoes !== t.aceitaFracoes) throw new Error('Itens incompatíveis para consolidação.');
  const item = {
    ...a,
    quantidade: somarQuantidades(a.quantidade, b.quantidade),
    unidadeAssumida: a.unidadeAssumida || b.unidadeAssumida,
    contexto: [a.contexto, b.contexto].filter(Boolean).join(' · ') || null,
    trecho: `${a.trecho}\n${b.trecho}`,
    origens: [
      ...(a.origens.length ? a.origens : [{ contexto: a.contexto, snapshot: s }]),
      ...(b.origens.length ? b.origens : [{ contexto: b.contexto, snapshot: t }]),
    ],
  };
  if (analisarItem(item).pendencias.length) throw new Error('A consolidação ultrapassa o limite permitido.');
  return item;
}
