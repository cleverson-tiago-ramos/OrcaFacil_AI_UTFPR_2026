import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function Layout() {
  const tema = useColorScheme();
  const cores = tema === 'dark' ? DarkTheme : DefaultTheme;
  return <ThemeProvider value={cores}>
    <Stack screenOptions={{
      headerTransparent: false,
      headerStyle: { backgroundColor: cores.colors.background },
    }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'OrçaFácil AI' }} />
      <Stack.Screen name="orcamento-inteligente" options={{ title: 'Orçamento inteligente', headerBackButtonDisplayMode: 'minimal' }} />
      <Stack.Screen name="servicos" options={{ title: 'Catálogo de serviços' }} />
      <Stack.Screen name="__testes-sqlite" options={{ title: 'Validação SQLite' }} />
    </Stack>
  </ThemeProvider>;
}
