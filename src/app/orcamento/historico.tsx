import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, Cartao } from '@/components/orcamento/controles';
import { LinhaOrcamento } from '@/components/orcamentos/linha-orcamento';
import { ThemedText } from '@/components/themed-text';
import { EstadoConsulta } from '@/components/ui/estado-consulta';
import { listarHistorico } from '@/database/consultas-orcamento';
import type { Resumo } from '@/database/orcamento-schema';
import type { ConexaoSql } from '@/database/tipos';
import { useConsulta } from '@/hooks/use-consulta';
import { useTheme } from '@/hooks/use-theme';
import { periodo, type Filtro } from '@/services/orcamentos/filtros';

const origens = [
  { titulo: 'Todas', valor: undefined }, { titulo: 'Manual', valor: 'manual' }, { titulo: 'Inteligente', valor: 'inteligente' },
] as const;

export default function Historico() {
  const tema = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const coluna = width / fontScale < 320 ? s.colunaInteira : s.coluna;
  const lista = useRef<FlatList<Resumo>>(null);
  const [campos, editar] = useState<Filtro>({});
  const [filtro, aplicar] = useState<Filtro>({});
  const [expandido, expandir] = useState(false);
  const [erro, avisar] = useState('');
  const consultar = useCallback((db: ConexaoSql) => listarHistorico(db, filtro), [filtro]);
  const { resultado, recarregar } = useConsulta(consultar, 'Não foi possível consultar o histórico.');
  const filtrado = Boolean(filtro.texto?.trim() || filtro.origem || filtro.inicio || filtro.fim);

  function buscar(novo: Filtro) {
    try { periodo(novo); }
    catch (e) {
      avisar(e instanceof Error ? e.message : 'Confira as datas.');
      expandir(true);
      return;
    }
    Keyboard.dismiss();
    avisar('');
    editar(novo);
    aplicar({ ...novo });
    expandir(false);
    lista.current?.scrollToOffset({ offset: 0, animated: false });
  }

  const topo = <View style={{ gap: 10 }}>
    <Cartao>
      <Campo rotulo="Pesquisar orçamento" placeholder="Identificador ou nome do serviço" value={campos.texto ?? ''}
        onChangeText={texto => editar({ ...campos, texto })} returnKeyType="search" onSubmitEditing={() => buscar(campos)} />
      <View style={s.linha}>
        <View style={coluna}><Botao titulo={expandido ? 'Ocultar filtros' : 'Filtros'} icone={SlidersHorizontal} secundario agir={() => expandir(!expandido)} /></View>
        <View style={coluna}><Botao titulo="Buscar" icone={Search} agir={() => buscar(campos)} /></View>
      </View>
      {expandido && <>
        <ThemedText type="smallBold">Origem</ThemedText>
        <View style={s.linha}>
          {origens.map(o => {
            const ativo = campos.origem === o.valor;
            return <Pressable key={o.titulo} accessibilityRole="radio" accessibilityState={{ checked: ativo }}
              onPress={() => editar({ ...campos, origem: o.valor })}
              style={[s.opcao, { backgroundColor: ativo ? tema.button : tema.backgroundSelected }]}>
              <ThemedText type="smallBold" style={{ color: ativo ? '#FFFFFF' : tema.text }}>{o.titulo}</ThemedText>
            </Pressable>;
          })}
        </View>
        <View style={s.linha}>
          {(['inicio','fim'] as const).map(k => <View style={coluna} key={k}>
            <Campo rotulo={k === 'inicio' ? 'De' : 'Até'} placeholder="DD/MM/AAAA" keyboardType="number-pad"
              value={campos[k] ?? ''} onChangeText={v => editar({ ...campos, [k]: v.replace(/\D/g,'').slice(0,8)
                .replace(/^(\d{2})(\d)/,'$1/$2').replace(/^(\d{2}\/\d{2})(\d)/,'$1/$2') })} />
          </View>)}
        </View>
        {erro && <ThemedText accessibilityRole="alert" themeColor="danger">{erro}</ThemedText>}
        <Botao titulo="Aplicar filtros" agir={() => buscar(campos)} />
      </>}
      {(filtrado || expandido) && <Botao titulo="Limpar filtros" icone={X} secundario agir={() => buscar({})} />}
    </Cartao>
    {resultado.estado === 'pronto' && <ThemedText type="smallBold" themeColor="textSecondary" accessibilityLiveRegion="polite">
      {resultado.dados.length} {resultado.dados.length === 1 ? 'orçamento' : 'orçamentos'}{filtrado ? ' · Filtros ativos' : ''}
    </ThemedText>}
  </View>;
  return <SafeAreaView edges={['left','right','bottom']} style={{ flex: 1 }}>
    <FlatList<Resumo> ref={lista} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets
      contentContainerStyle={s.pagina} ListHeaderComponent={topo}
      data={resultado.estado === 'pronto' ? resultado.dados : []} keyExtractor={r => r.id}
      renderItem={({ item }) => <LinhaOrcamento registro={item} />}
      ListEmptyComponent={resultado.estado === 'erro' ? <EstadoConsulta mensagem={resultado.mensagem} repetir={recarregar} /> :
        resultado.estado === 'carregando' ? <EstadoConsulta mensagem="Consultando histórico…" carregando /> :
          <EstadoConsulta mensagem={filtrado ? 'Nenhum orçamento corresponde aos filtros.' : 'Seus orçamentos confirmados aparecerão aqui.'} />} />
  </SafeAreaView>;
}

const s = StyleSheet.create({
  pagina: { padding: 16, gap: 12, width: '100%', alignSelf: 'center', maxWidth: 760 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colunaInteira: { width: '100%' },
  coluna: { flexGrow: 1, flexBasis: 138 },
  opcao: { flexGrow: 1, minHeight: 48, paddingHorizontal: 10, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
