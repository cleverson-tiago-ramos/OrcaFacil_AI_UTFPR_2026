import { router } from 'expo-router';
import { CheckCheck, CircleCheck, FileText, Plus } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { moeda } from '@/domain/orcamento/financeiro';
import { analisarProposta, type ItemRevisao } from '@/domain/orcamento/revisao';
import type { useConfirmacao } from '@/hooks/use-confirmacao';
import { useTheme } from '@/hooks/use-theme';
import { Botao, Cartao } from './controles';

export function RodapeConfirmacao({ itens, fluxo, consultando }: {
  itens: ItemRevisao[]; fluxo: ReturnType<typeof useConfirmacao>; consultando: boolean;
}) {
  const tema = useTheme();
  const resumo = analisarProposta(itens);
  const valor = resumo.totalCentavos ?? resumo.totalParcialCentavos;
  const pendentes = resumo.itensPendentes;
  return <ScrollView style={[styles.rodape, { backgroundColor: tema.backgroundElement, borderColor: tema.border }]}
    keyboardShouldPersistTaps="handled" contentContainerStyle={styles.espacamento}>
    <View style={styles.conteudo}>
      {fluxo.status ? <ThemedText accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ color: tema.danger }}>{fluxo.status}</ThemedText> : null}
      <View style={styles.linha} accessibilityLiveRegion="polite">
        <ThemedText style={styles.valor}>{resumo.podeConfirmar ? 'Total' : 'Parcial'} · {valor == null ? '—' : moeda(valor)}</ThemedText>
        <ThemedText type="smallBold" themeColor={resumo.erro || pendentes ? 'danger' : 'textSecondary'}>
          {resumo.erro ?? (pendentes ? `${pendentes} ${pendentes === 1 ? 'item pendente' : 'itens pendentes'}`
            : resumo.podeConfirmar ? 'Tudo válido' : 'Sem itens')}
        </ThemedText>
      </View>
      <Botao icone={CheckCheck} titulo={fluxo.ocupado ? 'Salvando…' : consultando ? 'Consultando catálogo…' : 'Revisar e confirmar orçamento'}
        agir={() => fluxo.confirmar(itens)} bloqueado={!resumo.podeConfirmar || consultando || fluxo.ocupado} />
    </View>
  </ScrollView>;
}

export function SucessoConfirmacao({ salvo, novo }: {
  salvo: { id: string; totalCentavos: number }; novo: () => void;
}) {
  const tema = useTheme();
  return <Cartao>
    <CircleCheck size={36} color={tema.success} />
    <ThemedText accessibilityRole="header" type="subtitle">Orçamento salvo</ThemedText>
    <ThemedText style={styles.valor}>{moeda(salvo.totalCentavos)}</ThemedText>
    <ThemedText type="small" themeColor="textSecondary" selectable>ID · {salvo.id}</ThemedText>
    <Botao icone={FileText} titulo="Ver orçamento" agir={() => router.replace({ pathname: '/orcamento/[id]', params: { id: salvo.id } })} />
    <Botao secundario icone={Plus} titulo="Criar outro orçamento" agir={novo} />
  </Cartao>;
}

const styles = StyleSheet.create({
  rodape: { flexGrow: 0, maxHeight: '45%', borderTopWidth: StyleSheet.hairlineWidth },
  espacamento: { paddingHorizontal: 16, paddingVertical: 12 },
  conteudo: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 10 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  valor: { fontWeight: '700', fontSize: 19, lineHeight: 26, fontVariant: ['tabular-nums'] },
});
