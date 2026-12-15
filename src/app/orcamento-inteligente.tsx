import { ChevronDown, ChevronUp, Pencil } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { Solicitacao } from '@/components/orcamento/solicitacao';
import { EstadoGeracao } from '@/components/orcamento/estado-geracao';
import { Revisao } from '@/components/orcamento/revisao';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { EstadoConsulta } from '@/components/ui/estado-consulta';
import { ThemedText } from '@/components/themed-text';
import { listarServicos } from '@/database/catalogo-repository';
import { bancoLocal } from '@/database/connection';
import { RodapeConfirmacao, SucessoConfirmacao } from '@/components/orcamento/confirmacao';
import { useConfirmacao } from '@/hooks/use-confirmacao';
import { associarOcorrencias } from '@/domain/orcamento/associar-ocorrencias';
import type { Servico } from '@/domain/orcamento/catalogo';
import { mesmoServico } from '@/domain/orcamento/item-manual';
import { capturarServico } from '@/domain/orcamento/service-snapshot';
import { associar, type ItemRevisao } from '@/domain/orcamento/revisao';
import { useCatalogoLocal } from '@/hooks/use-catalogo-local';
import { useDescarteProposta } from '@/hooks/use-descarte-proposta';
import { useGeracaoOrcamento } from '@/hooks/use-geracao-orcamento';
import { useTheme } from '@/hooks/use-theme';
import { interpretar } from '@/services/interpretacoes-client';
import { ErroInterpretacao } from '@/services/interpretacoes-erros';

import { enderecoApi } from '@/services/endereco-api';

export default function OrcamentoInteligente() {
  const tema = useTheme();
  const { catalogo, recarregar } = useCatalogoLocal();
  const [servicosRevisao, setServicosRevisao] = useState<Servico[]>([]);
  const [texto, setTexto] = useState('');
  const [itens, setItens] = useState<ItemRevisao[] | null>(null);
  const fluxo = useConfirmacao('inteligente');
  const { status, setStatus, salvo, reiniciar } = fluxo;
  const [consultando, setConsultando] = useState(false);
  const ocupado = fluxo.ocupado || consultando;
  const operacao = useRef(false);
  const [expandido, expandir] = useState(false);
  const geracao = useGeracaoOrcamento();

  useDescarteProposta(!salvo && (Boolean(texto.trim()) || Boolean(itens)), () => {
    geracao.cancelar();
    setTexto('');
    setItens(null);
  }, fluxo.ocupado);

  function gerar() {
    if (catalogo.estado !== 'pronto' || !catalogo.servicos.length || !texto.trim() || operacao.current || geracao.carregando) return;
    Keyboard.dismiss();
    reiniciar();
    setItens(null);
    void geracao.gerar(async signal => {
      const db = await bancoLocal();
      const atual = await listarServicos(db);
      if (!atual.length) {
        recarregar();
        throw new ErroInterpretacao('ENTRADA_INVALIDA');
      }
      const resposta = await interpretar(texto, atual, enderecoApi, signal);
      const vigente = await listarServicos(db);
      return { vigente, itens: associarOcorrencias(resposta.ocorrencias, resposta.referencias, vigente) };
    }, resultado => {
      if (resultado.itens.length) {
        expandir(false);
        setServicosRevisao(resultado.vigente);
        setItens(resultado.itens);
      }
      else setStatus('Nenhum serviço foi encontrado no pedido. Revise o texto e tente novamente.');
    });
  }

  async function selecionar(item: ItemRevisao, exibido: Servico) {
    if (operacao.current) return;
    operacao.current = true;
    setConsultando(true);
    try {
      const vigentes = await listarServicos(await bancoLocal());
      setServicosRevisao(vigentes);
      const atual = vigentes.find(s => s.id === exibido.id);
      if (!atual || !mesmoServico(exibido, atual)) {
        setStatus('O catálogo mudou. Confira os dados e selecione o serviço novamente.');
        return;
      }
      const snapshot = capturarServico(atual);
      setItens(anteriores => anteriores?.map(i => i.id === item.id ? associar(i, snapshot) : i) ?? null);
      reiniciar();
    } catch {
      setStatus('Não foi possível consultar o catálogo. Tente selecionar o serviço novamente.');
    } finally {
      operacao.current = false;
      setConsultando(false);
    }
  }

  function editarPedido() {
    Alert.alert('Editar solicitação?', 'A revisão atual será descartada. O texto será mantido.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Editar pedido', style: 'destructive', onPress: () => {
        setItens(null);
        reiniciar();
      } },
    ]);
  }

  return <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: tema.background }}>
    <ScrollView style={{ flex: 1 }} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.conteudo}>
        {catalogo.estado === 'carregando' && <EstadoConsulta mensagem="Carregando catálogo…" carregando />}
        {catalogo.estado === 'erro' && <EstadoConsulta mensagem="Não foi possível abrir o catálogo local." repetir={recarregar} />}
        {status && !itens ? <Cartao><ThemedText accessibilityRole="alert" accessibilityLiveRegion="polite">{status}</ThemedText></Cartao> : null}
        {salvo ? <SucessoConfirmacao salvo={salvo} novo={() => {
          setTexto(''); setItens(null); reiniciar();
        }} /> : <>
          {itens ? <>
            <Botao secundario icone={expandido ? ChevronUp : ChevronDown} bloqueado={ocupado}
              titulo={expandido ? 'Recolher solicitação' : 'Ver solicitação'} agir={() => expandir(!expandido)} />
            {expandido && <Cartao>
              <ThemedText>{texto}</ThemedText>
              <Botao secundario icone={Pencil} titulo="Editar solicitação" agir={editarPedido} bloqueado={ocupado} />
            </Cartao>}
          </> : <Solicitacao texto={texto} editar={setTexto} gerar={gerar} carregando={geracao.carregando}
            catalogoVazio={catalogo.estado === 'pronto' && !catalogo.servicos.length} indisponivel={catalogo.estado !== 'pronto' || ocupado} />}
          <EstadoGeracao {...geracao} repetir={gerar} repetirBloqueado={catalogo.estado !== 'pronto' || !catalogo.servicos.length || !texto.trim()} />
          {itens && <View pointerEvents={ocupado ? 'none' : 'auto'}>
            <Revisao itens={itens} atualizar={novos => { reiniciar(); setItens(novos); }}
              catalogo={servicosRevisao} selecionar={selecionar} />
          </View>}
        </>}
      </View>
    </ScrollView>
    {itens && !salvo && <RodapeConfirmacao itens={itens} consultando={consultando} fluxo={fluxo} />}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 24 },
  conteudo: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16 },
});
