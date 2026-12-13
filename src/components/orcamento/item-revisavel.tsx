import { CheckCircle2, ChevronDown, CircleAlert, Layers, Sparkles, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Botao, Campo, Cartao } from './controles';
import { unidades, type Servico } from '@/domain/orcamento/catalogo';
import { analisarItem, unidadeCanonica, type ItemRevisao } from '@/domain/orcamento/revisao';
import { moeda } from '@/domain/orcamento/financeiro';
import { useTheme } from '@/hooks/use-theme';

export function ItemRevisavel({ item, catalogo, escolherServico, editar, remover, marcado, marcar, manual }: {
  item: ItemRevisao; catalogo: Servico[]; editar: (item: ItemRevisao) => void; remover: () => void;
  escolherServico: (servico: Servico) => void;
  manual: boolean; marcado: boolean; marcar: () => void;
}) {
  const [escolhendo, escolher] = useState(false);
  const [editandoUnidade, abrirUnidade] = useState(false);
  const tema = useTheme();
  const analise = analisarItem(item);
  const valido = !analise.pendencias.length;
  const Estado = valido ? CheckCircle2 : CircleAlert;
  const cor = valido ? tema.text : tema.danger;
  const sugestoes = item.candidatos.flatMap(id => catalogo.find(s => s.id === id) ?? []);
  const unidade = unidadeCanonica(item.unidade) ?? item.unidade;
  const servico = item.snapshot;

  function selecionar(s: Servico) {
    escolherServico(s);
    escolher(false);
  }

  return <Cartao>
    <View style={styles.linha}>
      <Estado accessible={false} size={19} color={valido ? tema.success : cor} />
      <ThemedText accessibilityRole="header" style={styles.nome}>{servico?.nome ?? 'Escolha o serviço'}</ThemedText>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remover item: ${item.trecho || servico?.nome}`} onPress={remover} style={styles.excluir}>
        <Trash2 size={19} color={tema.textSecondary} />
      </Pressable>
    </View>
    {!manual && <ThemedText type="small" themeColor="textSecondary">{item.trecho}</ThemedText>}
    {servico && <ThemedText type="smallBold">{moeda(servico.precoCentavos)} por {servico.codigoUnidade}</ThemedText>}
    {!servico && !escolhendo && sugestoes.length > 0 && <View style={{ gap: 6 }}>
      <View style={styles.linha}>
        <Sparkles size={16} color={tema.text} />
        <ThemedText type="smallBold">Sugestão do catálogo</ThemedText>
      </View>
      {sugestoes.slice(0, 1).map(s => <Botao key={s.id} titulo={`${s.nome} · ${moeda(s.precoCentavos)}/${s.codigoUnidade}`}
        agir={() => selecionar(s)} />)}
    </View>}
    {!manual && <Botao titulo={escolhendo ? 'Fechar seleção' : servico ? 'Substituir serviço' : sugestoes.length > 1 ? 'Outras sugestões e catálogo' : 'Ver catálogo completo'}
      agir={() => escolher(!escolhendo)} secundario />}
    {escolhendo && <View style={{ gap: 8 }}>
      {[...sugestoes, ...catalogo.filter(s => !item.candidatos.includes(s.id))].map(s =>
        <Botao key={s.id} titulo={`${s.nome} · ${moeda(s.precoCentavos)}/${s.codigoUnidade}`}
          icone={item.candidatos.includes(s.id) ? Sparkles : undefined} agir={() => selecionar(s)} secundario />)}
    </View>}
    <View style={[styles.linha, { flexWrap: 'wrap', alignItems: 'flex-end' }]}>
      <View style={styles.coluna}>
        <Campo rotulo="Quantidade" value={item.quantidade.replace('.', ',')} keyboardType="decimal-pad" selectTextOnFocus
          onChangeText={quantidade => editar({ ...item, quantidade })} />
      </View>
      <View style={[styles.coluna, { gap: 6 }]}>
        <ThemedText type="smallBold">{manual ? 'Unidade do catálogo' : 'Unidade'}</ThemedText>
        {manual ? <View style={[styles.unidade, { backgroundColor: tema.background }]}><ThemedText>{unidade}</ThemedText></View> : <Botao icone={ChevronDown} titulo={unidade ?? 'Informar'} agir={() => abrirUnidade(!editandoUnidade)} secundario />}
      </View>
    </View>
    {item.unidadeAssumida && <ThemedText type="small">Unidade assumida do catálogo</ThemedText>}
    {item.unidadeInformada && <ThemedText type="small">Unidade informada no pedido</ThemedText>}
    {editandoUnidade && <ScrollView horizontal contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
      {unidades.map(u => <Botao key={u} titulo={u} agir={() => {
        editar({ ...item, unidade: u, unidadeAmbigua: false, unidadeAssumida: false, unidadeInformada: false });
        abrirUnidade(false);
      }} secundario />)}
    </ScrollView>}
    {analise.pendencias.map(p => <ThemedText key={p} type="smallBold" style={{ color: cor }} accessibilityRole="alert">{p}</ThemedText>)}
    {analise.subtotalCentavos !== null && <ThemedText style={{ color: cor, fontWeight: '700' }}>Subtotal · {moeda(analise.subtotalCentavos)}</ThemedText>}
    {!manual && (valido || marcado) && <Botao icone={Layers} titulo={marcado ? 'Desmarcar item' : 'Marcar para consolidar'} agir={marcar} secundario />}
  </Cartao>;
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  coluna: { flex: 1, minWidth: 115 },
  unidade: { paddingHorizontal: 14, minHeight: 48, justifyContent: 'center', borderRadius: 12 },
  nome: { flex: 1, fontSize: 18, fontWeight: '700' },
  excluir: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center' },
});
