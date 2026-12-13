import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { useColorScheme } from 'react-native';

export default function Layout() {
  const tema = useColorScheme();
  const coresApp = useTheme();
  const base = tema === 'dark' ? DarkTheme : DefaultTheme;
  const cores = { ...base, colors: { ...base.colors, background: coresApp.background,
    text: coresApp.text, primary: coresApp.primary, card: coresApp.backgroundElement } };
  return <ThemeProvider value={cores}>
    <Stack screenOptions={{
      headerTransparent: false,
      headerStyle: { backgroundColor: coresApp.background },
      headerTintColor: coresApp.text,
      headerTitleStyle: { fontSize: 18, fontWeight: '700' },
      headerShadowVisible: false,
      headerBackButtonDisplayMode: 'minimal',
    }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'OrçaFácil AI' }} />
      <Stack.Screen name="orcamento-inteligente" options={{ title: 'Orçamento inteligente' }} />
      <Stack.Screen name="servicos" options={{ title: 'Catálogo de serviços' }} />
      <Stack.Screen name="orcamento/manual" options={{ title: "Orçamento manual" }} />
      <Stack.Screen name="orcamento/historico" options={{ title: "Histórico" }} />
      <Stack.Screen name="orcamento/[id]" options={{ title: "Detalhes do orçamento" }} />
      <Stack.Screen name="__testes-sqlite" options={{ title: 'Validação SQLite' }} />
    </Stack>
  </ThemeProvider>;
}
