import { router } from 'expo-router';
import { Plus, Sparkles } from 'lucide-react-native';
import { View } from 'react-native';
import { Campo, Botao, Cartao } from './controles';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export function Solicitacao({ texto, editar, gerar, carregando, catalogoVazio, indisponivel }: {
  texto: string; editar: (t: string) => void; gerar: () => void; carregando: boolean;
  catalogoVazio: boolean; indisponivel: boolean;
}) {
  const tema = useTheme();
  return <Cartao>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Sparkles size={22} color={tema.primary} />
      <ThemedText accessibilityRole="header" type="subtitle" style={{ flex: 1 }}>Descreva o pedido</ThemedText>
    </View>
    <ThemedText themeColor="textSecondary">
      {process.env.EXPO_PUBLIC_MOCK === '1'
        ? 'Ambiente simulado · Sem Gemini. Use apenas dados fictícios e revise os itens antes de confirmar.'
        : 'A IA sugere os serviços. Você revisa os itens e confirma os valores do seu catálogo.'}
    </ThemedText>
    <Campo rotulo="Solicitação de orçamento" placeholder="Ex.: Pintar 2,5 m² na cozinha e instalar 3 tomadas."
      multiline maxLength={2000} value={texto} onChangeText={editar} editable={!carregando} />
    <ThemedText type="small" themeColor="textSecondary">Evite incluir dados pessoais do cliente.</ThemedText>
    {catalogoVazio ? <>
      <ThemedText>Cadastre pelo menos um serviço para gerar uma proposta.</ThemedText>
      <Botao icone={Plus} titulo="Abrir cadastro de serviços" agir={() => router.push({ pathname: '/servicos', params: { origem: 'orcamento' } })} secundario />
    </> : null}
    <Botao icone={Sparkles} titulo="Gerar proposta" agir={gerar} bloqueado={carregando || indisponivel || catalogoVazio || !texto.trim()} />
  </Cartao>;
}
