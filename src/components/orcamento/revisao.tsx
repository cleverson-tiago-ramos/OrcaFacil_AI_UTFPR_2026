import { useEffect, useRef, useState, type ElementRef } from 'react';
import { AccessibilityInfo, findNodeHandle, View } from 'react-native';
import type { Servico } from '@/domain/orcamento/catalogo';
import { consolidar } from '@/domain/orcamento/consolidacao';
import { moeda } from '@/domain/orcamento/financeiro';
import { analisarProposta, type ItemRevisao } from '@/domain/orcamento/revisao';
import { ThemedText } from '@/components/themed-text';
import { Botao } from './controles';
import { ItemRevisavel } from './item-revisavel';

export function Revisao({ itens, atualizar, catalogo, confirmar, salvando }: {
  itens: ItemRevisao[]; atualizar: (itens: ItemRevisao[]) => void; catalogo: Servico[];
  confirmar: () => void; salvando: boolean;
}) {
  const [marcados, setMarcados] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const foco = useRef<ElementRef<typeof View>>(null);
  const resumo = analisarProposta(itens);
  useEffect(() => {
    const id = findNodeHandle(foco.current);
    if (id) AccessibilityInfo.setAccessibilityFocus(id);
  }, []);

  function juntar() {
    const [a, b] = itens.filter(i => marcados.includes(i.id));
    if (!a || !b) return;
    try {
      const combinado = consolidar(a, b);
      const novos = itens.filter(i => i.id !== b.id).map(i => i.id === a.id ? combinado : i);
      if (analisarProposta(novos).erro) throw new Error('Total acima do limite.');
      atualizar(novos);
      setMarcados([]);
      setErro(null);
    } catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível consolidar.'); }
  }

  return <View style={{ gap: 14 }}>
    <View ref={foco} accessible accessibilityRole="header" accessibilityLabel="Revisar proposta"><ThemedText type="title">Revisar proposta</ThemedText></View>
    {itens.map(item => <ItemRevisavel key={item.id} item={item} catalogo={catalogo} marcado={marcados.includes(item.id)}
      editar={novo => atualizar(itens.map(i => i.id === item.id ? novo : i))}
      remover={() => { atualizar(itens.filter(i => i.id !== item.id)); setMarcados(marcados.filter(id => id !== item.id)); }}
      marcar={() => setMarcados(marcados.includes(item.id) ? marcados.filter(id => id !== item.id) : [...marcados.slice(-1), item.id])} />)}
    {marcados.length === 2 ? <Botao titulo="Consolidar itens marcados" agir={juntar} secundario /> : null}
    {erro || resumo.erro ? <ThemedText accessibilityRole="alert" accessibilityLiveRegion="polite">{erro ?? resumo.erro}</ThemedText> : null}
    {resumo.totalParcialCentavos !== null && <ThemedText>Total parcial · {moeda(resumo.totalParcialCentavos)}</ThemedText>}
    {resumo.totalCentavos !== null && <ThemedText type="subtitle">Total · {moeda(resumo.totalCentavos)}</ThemedText>}
    <Botao titulo="Revisar e confirmar orçamento" agir={confirmar} bloqueado={!resumo.podeConfirmar || salvando} />
  </View>;
}
