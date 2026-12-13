import { Sparkles } from 'lucide-react-native';
import { Link } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Campo, Botao } from './controles';
import { ThemedText } from '@/components/themed-text';

export function Solicitacao({ texto, editar, gerar, carregando, catalogoVazio, indisponivel }: {
  texto: string; editar: (t: string) => void; gerar: () => void; carregando: boolean;
  catalogoVazio: boolean; indisponivel: boolean;
}) {
  return <View style={styles.grupo}>
    <Campo rotulo="Solicitação de orçamento" placeholder="Ex.: Pintar 2,5 m² na cozinha"
      multiline maxLength={2000} value={texto} onChangeText={editar} editable={!carregando} />
    {catalogoVazio ? <>
      <ThemedText>Cadastre pelo menos um serviço para gerar uma proposta.</ThemedText>
      <Link href={{ pathname: "/servicos", params: { origem: "orcamento" } }} push asChild><ThemedText accessibilityRole="link" style={styles.link}>Abrir cadastro de serviços</ThemedText></Link>
    </> : null}
    <Botao icone={Sparkles} titulo="Gerar proposta" agir={gerar} bloqueado={carregando || indisponivel || catalogoVazio || !texto.trim()} />
  </View>;
}
const styles = StyleSheet.create({
  grupo: { gap: 12 },
  link: { textDecorationLine: 'underline', minHeight: 48, paddingVertical: 12 },
});
