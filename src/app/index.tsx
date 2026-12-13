import { router } from 'expo-router';
import { ClipboardList, Sparkles } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao, Cartao } from '@/components/orcamento/controles';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export default function Inicio() {
  const tema = useTheme();
  return <SafeAreaView style={[styles.tela, { backgroundColor: tema.background }]}>
    <View style={styles.conteudo}>
      <ThemedText accessibilityRole="header" type="title">OrçaFácil AI</ThemedText>
      <Cartao>
        <Sparkles color={tema.text} size={24} />
        <ThemedText type="subtitle">Crie um orçamento a partir do pedido</ThemedText>
        <Botao titulo="Criar orçamento inteligente" agir={() => router.push('/orcamento-inteligente')} />
      </Cartao>
      <Cartao>
        <ClipboardList color={tema.text} size={24} />
        <ThemedText type="subtitle">Catálogo de serviços</ThemedText>
        <Botao titulo="Abrir catálogo" agir={() => router.push('/servicos')} secundario />
      </Cartao>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 20 },
  conteudo: { flex: 1, justifyContent: 'center', width: '100%', maxWidth: 640, alignSelf: 'center', gap: 20 },
});
