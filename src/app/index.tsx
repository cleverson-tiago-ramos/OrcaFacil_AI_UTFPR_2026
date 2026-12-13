import { router } from 'expo-router';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, ClipboardCheck, FilePenLine, History, Sparkles } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Indicadores } from '@/components/orcamentos/indicadores';
import { LinhaOrcamento } from '@/components/orcamentos/linha-orcamento';
import { ThemedText } from '@/components/themed-text';
import { EstadoConsulta } from '@/components/ui/estado-consulta';
import { lerPainel } from '@/database/consultas-orcamento';
import { useConsulta } from '@/hooks/use-consulta';
import { useTheme } from '@/hooks/use-theme';

const atalhos = [
  { nome: 'Orçamento inteligente', rota: '/orcamento-inteligente', icone: Sparkles },
  { nome: 'Orçamento manual', rota: '/orcamento/manual', icone: FilePenLine },
  { nome: 'Catálogo de serviços', rota: '/servicos', icone: BriefcaseBusiness },
  { nome: 'Histórico', rota: '/orcamento/historico', icone: History },
] as const;

export default function Inicio() {
  const tema = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const { resultado, recarregar } = useConsulta(lerPainel, 'Não foi possível consultar os orçamentos e serviços.');
  const estreito = width / fontScale < 330;
  return <SafeAreaView style={{ flex: 1, backgroundColor: tema.background }}>
    <ScrollView contentContainerStyle={s.pagina}>
      <View style={s.marca} accessible accessibilityRole="header" accessibilityLabel="OrçaFácil AI">
        <View style={[s.logo, { backgroundColor: tema.button }]}><ClipboardCheck color="white" size={24} /></View>
        <ThemedText type="title" style={{ flexShrink: 1, letterSpacing: -0.6 }}>OrçaFácil <ThemedText themeColor="primary" type="title">AI</ThemedText></ThemedText>
      </View>
      {resultado.estado === 'pronto' ? <Indicadores dados={resultado.dados} /> :
        resultado.estado === 'erro' ? <EstadoConsulta mensagem={resultado.mensagem} repetir={recarregar} /> :
          <EstadoConsulta mensagem="Carregando resumo…" carregando />}
      <ThemedText accessibilityRole="header" type="subtitle">Acesso rápido</ThemedText>
      <View style={s.grid}>
        {atalhos.map(({ nome, rota, icone: Icone }) => <Pressable key={rota} accessibilityRole="button"
          accessibilityLabel={nome} onPress={() => router.push(rota)}
          style={({ pressed }) => [s.atalho, { flexBasis: estreito ? '100%' : '46%', borderColor: tema.border,
            backgroundColor: pressed ? tema.backgroundSelected : tema.backgroundElement }]}>
          <View style={s.linha}>
            <View style={[s.simbolo, { backgroundColor: tema.backgroundSelected }]}><Icone color={tema.primary} size={20} /></View>
            <ArrowUpRight size={18} color={tema.textSecondary} />
          </View>
          <ThemedText style={s.nome}>{nome}</ThemedText>
        </Pressable>)}
      </View>
      {resultado.estado === 'pronto' && <View style={{ gap: 10 }}>
        <View style={s.linha}>
          <ThemedText type="subtitle" accessibilityRole="header">Recentes</ThemedText>
          <Pressable accessibilityRole="button" accessibilityLabel="Ver todo o histórico"
            onPress={() => router.push('/orcamento/historico')} style={s.link}>
            <ThemedText type="smallBold" themeColor="primary">Ver todos</ThemedText>
            <ArrowRight size={16} color={tema.primary} />
          </Pressable>
        </View>
        {resultado.dados.recentes.length ? resultado.dados.recentes.map(registro => <LinhaOrcamento key={registro.id} registro={registro} />) :
          <EstadoConsulta mensagem={resultado.dados.quantidadeServicos ? 'Confirme seu primeiro orçamento para vê-lo aqui.' : 'Cadastre um serviço para começar seu primeiro orçamento.'} />}
      </View>}
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  pagina: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28, gap: 16 },
  marca: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 2 },
  logo: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  atalho: { flexGrow: 1, gap: 10, padding: 14, borderWidth: 1, borderRadius: 18 },
  simbolo: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nome: { fontWeight: '700', lineHeight: 21 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  link: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 5 },
});
