import { CheckCheck, ChevronDown, ChevronUp, Pencil } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { Solicitacao } from '@/components/orcamento/solicitacao';
import { EstadoGeracao } from '@/components/orcamento/estado-geracao';
import { Revisao } from '@/components/orcamento/revisao';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { ThemedText } from '@/components/themed-text';
import { listarServicos } from '@/database/catalogo-repository';
import { bancoLocal } from '@/database/connection';
import { gerarId } from '@/database/id';
import { gravarOrcamento } from '@/database/orcamento-repository';
import { associarOcorrencias } from '@/domain/orcamento/associar-ocorrencias';
import type { Servico } from '@/domain/orcamento/catalogo';
import { moeda } from '@/domain/orcamento/financeiro';
import { prepararConfirmacao } from '@/domain/orcamento/finalizar';
import { capturarServico } from '@/domain/orcamento/service-snapshot';
import { analisarProposta, associar, type ItemRevisao } from '@/domain/orcamento/revisao';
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
  const [status, setStatus] = useState('');
  const [salvo, setSalvo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const idConfirmacao = useRef<string | null>(null);
  const [consultando, setConsultando] = useState(false);
  const ocupado = salvando || consultando;
  const operacao = useRef(false);
  const [expandido, expandir] = useState(false);
  const resumo = itens && !salvo ? analisarProposta(itens) : null;
  const geracao = useGeracaoOrcamento();

  useDescarteProposta(!salvo && (Boolean(texto.trim()) || Boolean(itens)), geracao.cancelar);

  function gerar() {
    if (catalogo.estado !== 'pronto' || !catalogo.servicos.length || !texto.trim() || operacao.current || geracao.carregando) return;
    Keyboard.dismiss();
    setStatus('');
    setItens(null);
    setSalvo(false);
    idConfirmacao.current = null;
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
      if (!atual || atual.nome !== exibido.nome || atual.descricao !== exibido.descricao ||
          atual.precoCentavos !== exibido.precoCentavos || atual.codigoUnidade !== exibido.codigoUnidade ||
          atual.aceitaFracoes !== exibido.aceitaFracoes) {
        setStatus('O catálogo mudou. Confira os dados e selecione o serviço novamente.');
        return;
      }
      const snapshot = capturarServico(atual);
      setItens(anteriores => anteriores?.map(i => i.id === item.id ? associar(i, snapshot) : i) ?? null);
      idConfirmacao.current = null;
      setStatus('');
    } catch {
      setStatus('Não foi possível consultar o catálogo. Tente selecionar o serviço novamente.');
    } finally {
      operacao.current = false;
      setConsultando(false);
    }
  }

  function confirmar() {
    if (!itens || operacao.current) return;
    let proposta;
    try { proposta = prepararConfirmacao('', itens, true); }
    catch { setStatus('Resolva as pendências antes de confirmar.'); return; }
    Alert.alert('Confirmar orçamento?', `Total a salvar: ${moeda(proposta.totalCentavos)}.`, [
      { text: 'Continuar revisando', style: 'cancel' },
      { text: 'Confirmar e salvar', onPress: async () => {
        if (operacao.current) return;
        operacao.current = true;
        setSalvando(true);
        try {
          const db = await bancoLocal();
          idConfirmacao.current ??= await gerarId(db);
          await gravarOrcamento(db, prepararConfirmacao(idConfirmacao.current, itens, true));
          setSalvo(true);
          setStatus(`Orçamento de ${moeda(proposta.totalCentavos)} confirmado e salvo neste dispositivo.`);
          AccessibilityInfo.announceForAccessibility('Orçamento confirmado e salvo.');
        } catch { setStatus('Não foi possível salvar. A proposta continua disponível para revisão.'); }
        finally { operacao.current = false; setSalvando(false); }
      } },
    ]);
  }

  function editarPedido() {
    Alert.alert('Editar solicitação?', 'A revisão atual será descartada. O texto será mantido.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Editar pedido', style: 'destructive', onPress: () => {
        setItens(null);
        setStatus('');
        idConfirmacao.current = null;
      } },
    ]);
  }

  const valor = resumo?.totalCentavos ?? resumo?.totalParcialCentavos;
  return <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: tema.background }}>
    <ScrollView style={{ flex: 1 }} automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.conteudo}>
        {!itens && <ThemedText>Descreva o pedido e revise os serviços antes de confirmar.</ThemedText>}
        {catalogo.estado === 'carregando' && <ThemedText accessibilityLiveRegion="polite">Carregando catálogo…</ThemedText>}
        {catalogo.estado === 'erro' && <Cartao>
          <ThemedText accessibilityRole="alert">Não foi possível abrir o catálogo local.</ThemedText>
          <Botao titulo="Recarregar catálogo" agir={recarregar} secundario />
        </Cartao>}
        {status && (!itens || salvo) ? <Cartao><ThemedText accessibilityRole="alert" accessibilityLiveRegion="polite">{status}</ThemedText></Cartao> : null}
        {salvo ? <Botao titulo="Criar outro orçamento" agir={() => {
          setTexto(''); setItens(null); setStatus(''); setSalvo(false); idConfirmacao.current = null;
        }} /> : <>
          {itens ? <>
            <Botao secundario icone={expandido ? ChevronUp : ChevronDown} bloqueado={ocupado}
              titulo={expandido ? 'Recolher solicitação' : 'Ver solicitação'} agir={() => expandir(!expandido)} />
            {expandido && <Cartao>
              <ThemedText>{texto}</ThemedText>
              <Botao secundario icone={Pencil} titulo="Editar solicitação" agir={editarPedido} bloqueado={ocupado} />
            </Cartao>}
          </> : <Solicitacao texto={texto} editar={setTexto} gerar={gerar} carregando={geracao.carregando}
            catalogoVazio={catalogo.estado === 'pronto' && !catalogo.servicos.length} indisponivel={catalogo.estado !== 'pronto' || salvando} />}
          <EstadoGeracao {...geracao} repetir={gerar} repetirBloqueado={catalogo.estado !== 'pronto' || !catalogo.servicos.length || !texto.trim()} />
          {itens && <View pointerEvents={ocupado ? 'none' : 'auto'}>
            <Revisao itens={itens} atualizar={novos => { setStatus(''); idConfirmacao.current = null; setItens(novos); }}
              catalogo={servicosRevisao} selecionar={selecionar} />
          </View>}
        </>}
      </View>
    </ScrollView>
    {resumo && <View style={[styles.rodape, { borderColor: tema.backgroundSelected }]}>
      <View style={[styles.conteudo, { gap: 8 }]}>
        {status ? <ThemedText accessibilityRole="alert">{status}</ThemedText> : null}
        <View style={styles.linha} accessibilityLiveRegion="polite">
          <ThemedText style={{ fontWeight: '700', fontSize: 18 }}>
            {resumo.podeConfirmar ? 'Total' : 'Parcial'} · {valor == null ? '—' : moeda(valor)}
          </ThemedText>
          <ThemedText type="smallBold">{resumo.erro ?? (resumo.itensPendentes
            ? `${resumo.itensPendentes} ${resumo.itensPendentes === 1 ? 'item pendente' : 'itens pendentes'}`
            : resumo.podeConfirmar ? 'Tudo válido' : 'Sem itens')}</ThemedText>
        </View>
        <Botao icone={CheckCheck} titulo={salvando ? 'Salvando…' : 'Revisar e confirmar orçamento'}
          agir={confirmar} bloqueado={!resumo.podeConfirmar || ocupado} />
      </View>
    </View>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 24 },
  rodape: { paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth },
  linha: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  conteudo: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16 },
});
