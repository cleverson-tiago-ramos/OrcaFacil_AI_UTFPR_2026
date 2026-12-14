import { BriefcaseBusiness, Files, Wallet } from 'lucide-react-native';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import type { Painel } from '@/database/consultas-orcamento';
import { moeda } from '@/domain/orcamento/financeiro';

export function Indicadores({ dados }: { dados: Painel }) {
  const { width, fontScale } = useWindowDimensions();
  const estreito = width / fontScale < 285;
  return <View style={s.card}>
    <View pointerEvents="none" style={[s.arco, { right: -82, top: -139 }]} />
    <View pointerEvents="none" style={[s.arco, { right: -150, top: -108 }]} />
    <View style={s.linha}>
      <Wallet color="white" size={19} />
      <ThemedText style={s.rotulo}>Valor orçado</ThemedText>
    </View>
    <ThemedText style={[s.valor, estreito && s.valorCompacto]} accessibilityLiveRegion="polite">{dados.valorOrcado === null ? 'Valor fora do limite' : moeda(dados.valorOrcado)}</ThemedText>
    <View style={[s.numeros, estreito && { flexDirection: 'column' }]}>
      <View style={[s.numero, estreito && { flexBasis: 'auto' }]}>
        <View style={s.linha}><Files size={16} color="white" /><ThemedText style={s.rotulo}>Orçamentos</ThemedText></View>
        <ThemedText style={s.quantidade}>{dados.quantidadeOrcamentos}</ThemedText>
      </View>
      <View style={[s.numero, estreito && { flexBasis: 'auto' }]}>
        <View style={s.linha}><BriefcaseBusiness size={16} color="white" /><ThemedText style={s.rotulo}>Serviços</ThemedText></View>
        <ThemedText style={s.quantidade}>{dados.quantidadeServicos}</ThemedText>
      </View>
    </View>
  </View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: '#2563EB', borderRadius: 22, padding: 20, overflow: 'hidden' },
  arco: { position: 'absolute', height: 260, width: 260, borderRadius: 130, borderWidth: 28, borderColor: '#ffffff0D' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  rotulo: { flexShrink: 1, color: 'white', fontSize: 14, lineHeight: 20, fontWeight: '600' },
  valor: { color: 'white', fontSize: 33, lineHeight: 42, fontWeight: '700', letterSpacing: -0.8, marginTop: 4, marginBottom: 14, fontVariant: ['tabular-nums'] },
  valorCompacto: { fontSize: 23, lineHeight: 30 },
  numeros: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, borderTopWidth: 1, borderColor: '#ffffff50', paddingTop: 14 },
  numero: { flexGrow: 1, flexBasis: 125, gap: 3 },
  quantidade: { color: 'white', fontSize: 21, lineHeight: 26, fontWeight: '700' },
});
