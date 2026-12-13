import { router, useFocusEffect } from 'expo-router';
import { ChevronRight, FilePenLine, Sparkles } from 'lucide-react-native';
import { useCallback, useRef, type ElementRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import type { Resumo } from '@/database/orcamento-schema';
import { moeda } from '@/domain/orcamento/financeiro';
import { useTheme } from '@/hooks/use-theme';

export function dataHora(iso: string) {
  const data = new Date(iso);
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' · ' + data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function LinhaOrcamento({ registro }: { registro: Resumo }) {
  const tema = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const compacto = width / fontScale < 365;
  const manual = registro.origem === 'manual';
  const nome = manual ? 'Manual' : 'Inteligente';
  const Icone = manual ? FilePenLine : Sparkles;
  const alvo = useRef<ElementRef<typeof View>>(null);
  const abriu = useRef(false);
  useFocusEffect(useCallback(() => {
    if (!abriu.current) return;
    const timer = setTimeout(() => {
      abriu.current = false;
      const id = findNodeHandle(alvo.current);
      if (id) AccessibilityInfo.setAccessibilityFocus(id);
    }, 350);
    return () => clearTimeout(timer);
  }, []));

  return <Pressable ref={alvo} accessibilityRole="button"
    accessibilityLabel={`Orçamento ${nome}, ${dataHora(registro.confirmadoEm)}, ${moeda(registro.totalCentavos)}, ID ${registro.id}`}
    onPress={() => {
      abriu.current = true;
      router.push({ pathname: '/orcamento/[id]', params: { id: registro.id } });
    }}
    style={({ pressed }) => [styles.linha, { backgroundColor: pressed ? tema.backgroundSelected : tema.backgroundElement, borderColor: tema.border }]}>
    <View style={[styles.icone, { backgroundColor: tema.backgroundSelected }]}>
      <Icone size={19} color={tema.primary} />
    </View>
    <View style={{ flex: 1, gap: 3 }}>
      <ThemedText style={styles.nome}>{nome} · #{registro.id.slice(0, 6).toUpperCase()}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">{dataHora(registro.confirmadoEm)}</ThemedText>
      {compacto && <ThemedText style={styles.nome}>{moeda(registro.totalCentavos)}</ThemedText>}
    </View>
    {!compacto && <ThemedText style={[styles.nome, { maxWidth: '39%' }]}>{moeda(registro.totalCentavos)}</ThemedText>}
    <ChevronRight size={18} color={tema.textSecondary} />
  </Pressable>;
}

const styles = StyleSheet.create({
  linha: { paddingHorizontal: 12, paddingVertical: 14, gap: 10, flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1 },
  icone: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  nome: { fontWeight: '700', fontSize: 15, lineHeight: 21, fontVariant: ['tabular-nums'] },
});
