import { Undo2 } from 'lucide-react-native';
import { useEffect, useRef, useState, type ElementRef } from 'react';
import { AccessibilityInfo, findNodeHandle, View } from 'react-native';
import type { Servico } from '@/domain/orcamento/catalogo';
import { consolidar } from '@/domain/orcamento/consolidacao';
import { analisarProposta, reincluir, type ItemRevisao } from '@/domain/orcamento/revisao';
import { ThemedText } from '@/components/themed-text';
import { Botao } from './controles';
import { ItemRevisavel } from './item-revisavel';

export function Revisao({ itens, atualizar, catalogo, selecionar, manual = false }: {
  itens: ItemRevisao[]; atualizar: (itens: ItemRevisao[]) => void; catalogo: Servico[];
} & ({ manual: true; selecionar?: never } | { manual?: false; selecionar: (item: ItemRevisao, servico: Servico) => void })) {
  const [removidos, setRemovidos] = useState<ItemRevisao[]>([]);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const foco = useRef<ElementRef<typeof View>>(null);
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
    <View ref={foco} accessible accessibilityRole="header" accessibilityLabel="Revisar proposta"><ThemedText style={{ fontSize: 20, fontWeight: '700' }}>Revisar proposta</ThemedText></View>
    {!manual && !itens.length && <ThemedText>Todos os itens foram removidos. Reponha um item ou edite a solicitação.</ThemedText>}
    {itens.map(item => <ItemRevisavel key={item.id} item={item} catalogo={catalogo} marcado={marcados.includes(item.id)}
      escolherServico={servico => selecionar?.(item, servico)}
      manual={manual}
      editar={novo => { setErro(null); atualizar(itens.map(i => i.id === item.id ? novo : i)); }}
      remover={() => {
        setErro(null);
        if (!manual) setRemovidos([...removidos, item]);
        atualizar(itens.filter(i => i.id !== item.id));
        setMarcados(marcados.filter(id => id !== item.id));
      }}
      marcar={() => setMarcados(marcados.includes(item.id) ? marcados.filter(id => id !== item.id) : [...marcados.slice(-1), item.id])} />)}
    {marcados.length === 2 ? <Botao titulo="Consolidar itens marcados" agir={juntar} secundario /> : null}
    {removidos.map(item => <Botao key={item.id} secundario icone={Undo2} titulo={`Reincluir · ${item.trecho}`}
      agir={() => {
        setErro(null);
        setRemovidos(removidos.filter(i => i.id !== item.id));
        atualizar([...itens, reincluir(item)]);
      }} />)}
    {erro && <ThemedText accessibilityRole="alert" accessibilityLiveRegion="polite">{erro}</ThemedText>}
  </View>;
}
