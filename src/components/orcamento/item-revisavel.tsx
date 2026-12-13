import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Botao, Campo, Cartao } from './controles';
import { unidades, type Servico } from '@/domain/orcamento/catalogo';
import { analisarItem, associar, type ItemRevisao } from '@/domain/orcamento/revisao';
import { capturarServico } from '@/domain/orcamento/service-snapshot';
import { moeda } from '@/domain/orcamento/financeiro';

export function ItemRevisavel({ item, catalogo, editar, remover, marcado, marcar }: {
  item: ItemRevisao; catalogo: Servico[]; editar: (item: ItemRevisao) => void; remover: () => void;
  marcado: boolean; marcar: () => void;
}) {
  const [escolhendo, escolher] = useState(false);
  const [editandoUnidade, abrirUnidade] = useState(false);
  const analise = analisarItem(item);
  const ordenado = [...catalogo].sort((a, b) => Number(item.candidatos.includes(b.id)) - Number(item.candidatos.includes(a.id)));

  return <Cartao>
    <ThemedText accessibilityRole="header" type="subtitle">{item.snapshot?.nome ?? 'Serviço a revisar'}</ThemedText>
    <ThemedText>{item.trecho}</ThemedText>
    <Botao titulo={escolhendo ? 'Fechar seleção' : item.snapshot ? 'Substituir serviço' : 'Selecionar serviço'} agir={() => escolher(!escolhendo)} secundario />
    {escolhendo ? <View style={{ gap: 8 }}>
      {ordenado.map(s => <Botao key={s.id} titulo={`${s.nome} · ${s.codigoUnidade}${item.candidatos.includes(s.id) ? ' · sugestão' : ''}`}
        agir={() => { editar(associar(item, capturarServico(s))); escolher(false); }} secundario />)}
    </View> : null}
    <Campo rotulo="Quantidade" value={item.quantidade} keyboardType="decimal-pad" onChangeText={quantidade => editar({ ...item, quantidade })} />
    <ThemedText>Unidade · {item.unidade ?? 'a informar'}{item.unidadeAssumida ? ' (assumida do catálogo)' : item.unidadeInformada ? ' (informada no pedido)' : ''}</ThemedText>
    <Botao titulo={editandoUnidade ? 'Fechar unidades' : 'Corrigir unidade'} agir={() => abrirUnidade(!editandoUnidade)} secundario />
    {editandoUnidade ? <ScrollView horizontal contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
      {unidades.map(u => <Botao key={u} titulo={u} agir={() => {
        editar({ ...item, unidade: u, unidadeAmbigua: false, unidadeAssumida: false, unidadeInformada: false });
        abrirUnidade(false);
      }} secundario />)}
    </ScrollView> : null}
    {analise.pendencias.map(p => <ThemedText key={p} accessibilityRole="alert">Pendente · {p}</ThemedText>)}
    {analise.subtotalCentavos !== null && <ThemedText>Subtotal · {moeda(analise.subtotalCentavos)}</ThemedText>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Botao titulo={marcado ? 'Desmarcar item' : 'Marcar para consolidar'} agir={marcar} secundario />
      <Botao titulo="Remover item" agir={remover} secundario />
    </View>
  </Cartao>;
}
