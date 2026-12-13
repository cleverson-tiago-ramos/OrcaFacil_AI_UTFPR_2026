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
import { moeda } from '@/domain/orcamento/financeiro';
import { prepararConfirmacao } from '@/domain/orcamento/finalizar';
import type { ItemRevisao } from '@/domain/orcamento/revisao';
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
  const [texto, setTexto] = useState('');
  const [itens, setItens] = useState<ItemRevisao[] | null>(null);
  const [status, setStatus] = useState('');
  const [salvo, setSalvo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const idConfirmacao = useRef<string | null>(null);
  const gravacao = useRef(false);
  const geracao = useGeracaoOrcamento();

  useDescarteProposta(!salvo && (Boolean(texto.trim()) || Boolean(itens)), geracao.cancelar);

  function gerar() {
    if (catalogo.estado !== 'pronto' || !catalogo.servicos.length || !texto.trim() || gravacao.current || geracao.carregando) return;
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
      return associarOcorrencias(resposta.ocorrencias, resposta.referencias, vigente);
    }, resultado => {
      if (resultado.length) setItens(resultado);
      else setStatus('Nenhum serviço foi encontrado no pedido. Revise o texto e tente novamente.');
    });
  }

  function confirmar() {
    if (!itens || gravacao.current) return;
    let proposta;
    try { proposta = prepararConfirmacao('', itens, true); }
    catch { setStatus('Resolva as pendências antes de confirmar.'); return; }
    Alert.alert('Confirmar orçamento?', `Total a salvar: ${moeda(proposta.totalCentavos)}.`, [
      { text: 'Continuar revisando', style: 'cancel' },
      { text: 'Confirmar e salvar', onPress: async () => {
        if (gravacao.current) return;
        gravacao.current = true;
        setSalvando(true);
        try {
          const db = await bancoLocal();
          idConfirmacao.current ??= await gerarId(db);
          await gravarOrcamento(db, prepararConfirmacao(idConfirmacao.current, itens, true));
          setSalvo(true);
          setStatus('Orçamento confirmado e salvo neste dispositivo.');
          AccessibilityInfo.announceForAccessibility('Orçamento confirmado e salvo.');
        } catch { setStatus('Não foi possível salvar. A proposta continua disponível para revisão.'); }
        finally { gravacao.current = false; setSalvando(false); }
      } },
    ]);
  }

  return <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: tema.background }} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
    <View style={styles.conteudo}>
      <ThemedText>Descreva o pedido e revise os serviços antes de confirmar.</ThemedText>
      {catalogo.estado === 'carregando' && <ThemedText accessibilityLiveRegion="polite">Carregando catálogo…</ThemedText>}
      {catalogo.estado === 'erro' && <Cartao>
        <ThemedText accessibilityRole="alert">Não foi possível abrir o catálogo local.</ThemedText>
        <Botao titulo="Recarregar catálogo" agir={recarregar} secundario />
      </Cartao>}
      {status ? <Cartao><ThemedText accessibilityRole="alert" accessibilityLiveRegion="polite">{status}</ThemedText></Cartao> : null}
      {salvo ? <Botao titulo="Criar outro orçamento" agir={() => {
        setTexto(''); setItens(null); setStatus(''); setSalvo(false); idConfirmacao.current = null;
      }} /> : <>
        <Solicitacao texto={texto} editar={setTexto} gerar={gerar} carregando={geracao.carregando}
          catalogoVazio={catalogo.estado === 'pronto' && !catalogo.servicos.length} indisponivel={catalogo.estado !== 'pronto' || salvando} />
        <EstadoGeracao {...geracao} repetir={gerar} repetirBloqueado={catalogo.estado !== 'pronto' || !catalogo.servicos.length || !texto.trim()} />
        {itens && <View pointerEvents={salvando ? 'none' : 'auto'}>
          <Revisao itens={itens} atualizar={novos => { idConfirmacao.current = null; setItens(novos); }}
            catalogo={catalogo.servicos} confirmar={confirmar} salvando={salvando} />
        </View>}
      </>}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 48 },
  conteudo: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16 },
});
