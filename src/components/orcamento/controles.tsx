import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode, Ref, ElementRef } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export function Botao({ ref, titulo, agir, icone: Icone, secundario = false, bloqueado = false }: {
  ref?: Ref<ElementRef<typeof View>>; titulo: string; icone?: LucideIcon; agir: () => void; secundario?: boolean; bloqueado?: boolean;
}) {
  const tema = useTheme();
  return (
    <Pressable ref={ref} accessibilityRole="button" accessibilityLabel={titulo} accessibilityState={{ disabled: bloqueado }}
      disabled={bloqueado} onPress={agir}
      style={({ pressed }) => [styles.botao, { backgroundColor: secundario ? tema.backgroundSelected : tema.button, opacity: bloqueado ? 0.55 : pressed ? 0.82 : 1 }]}>
      {Icone && <Icone accessible={false} size={19} color={secundario ? tema.text : '#ffffff'} />}
      <ThemedText style={[styles.rotuloBotao, { color: secundario ? tema.text : '#ffffff' }]}>{titulo}</ThemedText>
    </Pressable>
  );
}

export function Campo({ rotulo, ...props }: TextInputProps & { rotulo: string }) {
  const tema = useTheme();
  return (
    <View style={styles.campo}>
      <ThemedText style={styles.rotulo}>{rotulo}</ThemedText>
      <TextInput {...props} accessibilityLabel={rotulo}
        placeholderTextColor={tema.textSecondary}
        style={[styles.entrada, { color: tema.text, backgroundColor: tema.backgroundElement, borderColor: tema.inputBorder },
          props.multiline && styles.multilinha, props.style]} />
    </View>
  );
}

export function Cartao({ children }: { children: ReactNode }) {
  const tema = useTheme();
  return <View style={[styles.cartao, { backgroundColor: tema.backgroundElement, borderColor: tema.border }]}>{children}</View>;
}

const styles = StyleSheet.create({
  botao: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, minWidth: 48, justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14 },
  rotuloBotao: { flexShrink: 1, textAlign: 'center', fontWeight: '700' },
  campo: { gap: 6 },
  rotulo: { fontWeight: '600', fontSize: 14, lineHeight: 20 },
  entrada: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  multilinha: { minHeight: 138, textAlignVertical: 'top' },
  cartao: { borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
});
