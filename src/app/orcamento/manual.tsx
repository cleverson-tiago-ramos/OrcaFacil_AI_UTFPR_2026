import { router } from 'expo-router';
import { ChevronUp, CirclePlus, ListPlus, Plus } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RodapeConfirmacao, SucessoConfirmacao } from '@/components/orcamento/confirmacao';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { Revisao } from '@/components/orcamento/revisao';
import { ThemedText } from '@/components/themed-text';
import { buscarServico } from '@/database/catalogo-repository';
import { bancoLocal } from '@/database/connection';
import type { Servico } from '@/domain/orcamento/catalogo';
import { moeda } from '@/domain/orcamento/financeiro';
import { iniciarItemManual, mesmoServico } from '@/domain/orcamento/item-manual';
import type { ItemRevisao } from '@/domain/orcamento/revisao';
import { useCatalogoLocal } from '@/hooks/use-catalogo-local';
import { useConfirmacao } from '@/hooks/use-confirmacao';
import { useDescarteProposta } from '@/hooks/use-descarte-proposta';
import { useTheme } from '@/hooks/use-theme';

export default function Manual() {
  const tema = useTheme();
  const { catalogo, recarregar } = useCatalogoLocal();
  const fluxo = useConfirmacao('manual');
  const [itens, setItens] = useState<ItemRevisao[]>([]);
  const [expandido, expandir] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const consulta = useRef(false);
  const sequencia = useRef(0);
  const ocupado = consultando || fluxo.ocupado;
  useDescarteProposta(!fluxo.salvo && itens.length > 0, () => atualizar([]), fluxo.ocupado);

  function atualizar(novos: ItemRevisao[]) {
    fluxo.reiniciar();
    setItens(novos);
    if (!novos.length) expandir(true);
  }

  async function adicionar(servico: Servico) {
    if (consulta.current || fluxo.ocupado) return;
    Keyboard.dismiss();
    consulta.current = true;
    setConsultando(true);
    try {
      const atual = await buscarServico(await bancoLocal(), servico.id);
      if (!mesmoServico(servico, atual)) {
        recarregar();
        fluxo.setStatus('O catálogo mudou. Confira os dados e selecione novamente.');
        return;
      }
      const item = iniciarItemManual(`m${++sequencia.current}`, atual);
      atualizar([...itens, item]);
      expandir(false);
    } catch {
      fluxo.setStatus('Não foi possível consultar o serviço. Tente selecioná-lo novamente.');
    } finally {
      consulta.current = false;
      setConsultando(false);
    }
  }

  return <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: tema.background }}>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.conteudo}
      automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled">
      {fluxo.salvo ? <SucessoConfirmacao salvo={fluxo.salvo} novo={() => atualizar([])} /> : <>
        {catalogo.estado === 'carregando' && <ThemedText accessibilityLiveRegion="polite">Carregando catálogo…</ThemedText>}
        {catalogo.estado === 'erro' && <Cartao>
          <ThemedText accessibilityRole="alert">Não foi possível abrir o catálogo.</ThemedText>
          <Botao titulo="Tentar novamente" agir={recarregar} secundario />
        </Cartao>}
        {catalogo.estado === 'pronto' && (catalogo.servicos.length ? <>
          {itens.length ? <Botao icone={expandido ? ChevronUp : Plus} titulo={expandido ? 'Fechar catálogo' : 'Adicionar serviço'}
            secundario agir={() => expandir(!expandido)} bloqueado={ocupado} /> : null}
          {expandido && <Cartao>
            <ThemedText type="subtitle" accessibilityRole="header">Escolha um serviço</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">Cada inclusão cria um item. Você pode ajustar a quantidade antes de confirmar.</ThemedText>
            {catalogo.servicos.map(s => <Pressable key={s.id} accessibilityRole="button" disabled={ocupado}
              accessibilityLabel={`Adicionar ${s.nome}, ${moeda(s.precoCentavos)} por ${s.codigoUnidade}`}
              onPress={() => adicionar(s)}
              style={({ pressed }) => [styles.servico, { borderColor: tema.border, opacity: pressed ? 0.6 : 1 }]}>
              <View style={{ flex: 1, gap: 4 }}>
                <ThemedText style={{ fontWeight: '700' }}>{s.nome}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">{moeda(s.precoCentavos)} por {s.codigoUnidade}</ThemedText>
              </View>
              <CirclePlus color={tema.primary} size={22} />
            </Pressable>)}
          </Cartao>}
        </> : <Cartao>
          <ListPlus size={28} color={tema.primary} />
          <ThemedText type="subtitle">Catálogo vazio</ThemedText>
          <ThemedText>Cadastre um serviço e seu preço para começar.</ThemedText>
          <Botao titulo="Cadastrar serviço" icone={Plus} agir={() => router.push({ pathname: '/servicos', params: { origem: 'manual' } })} />
        </Cartao>)}
        {!itens.length && fluxo.status ? <ThemedText accessibilityRole="alert">{fluxo.status}</ThemedText> : null}
        {itens.length ? <View pointerEvents={ocupado ? 'none' : 'auto'}>
          <Revisao manual itens={itens} atualizar={atualizar} catalogo={catalogo.servicos} />
        </View> : null}
      </>}
    </ScrollView>
    {!fluxo.salvo && itens.length > 0 && <RodapeConfirmacao fluxo={fluxo} itens={itens} consultando={consultando} />}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  conteudo: { width: '100%', maxWidth: 752, alignSelf: 'center', padding: 16, gap: 16, paddingBottom: 24 },
  servico: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12, minHeight: 56, borderTopWidth: 1 },
});
