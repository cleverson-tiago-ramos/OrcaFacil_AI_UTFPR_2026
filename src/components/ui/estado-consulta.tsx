import { CircleAlert, FolderOpen, RotateCw } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';
import { Botao, Cartao } from '@/components/orcamento/controles';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export function EstadoConsulta({ mensagem, repetir, carregando = false }: {
  mensagem: string; repetir?: () => void; carregando?: boolean;
}) {
  const tema = useTheme();
  const Icone = repetir ? CircleAlert : FolderOpen;
  return <Cartao>
    <View accessible accessibilityRole={repetir ? 'alert' : 'text'} accessibilityLiveRegion="polite"
      style={{ alignItems: 'center', gap: 10, paddingVertical: 10 }}>
      {carregando ? <ActivityIndicator color={tema.primary} /> :
        <Icone accessible={false} size={26} color={repetir ? tema.danger : tema.primary} />}
      <ThemedText themeColor="textSecondary" style={{ textAlign: 'center' }}>{mensagem}</ThemedText>
    </View>
    {repetir && <Botao titulo="Tentar novamente" icone={RotateCw} agir={repetir} secundario />}
  </Cartao>;
}
