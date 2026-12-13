import { useEffect, useRef, type ElementRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, findNodeHandle, View } from 'react-native';
import { Botao, Cartao } from './controles';
import { ThemedText } from '@/components/themed-text';

export function EstadoGeracao({ carregando, erro, repetir, cancelar, repetirBloqueado }: {
  carregando: boolean; erro: string | null; repetir: () => void; cancelar: () => void; repetirBloqueado: boolean;
}) {
  const foco = useRef<ElementRef<typeof View>>(null);
  useEffect(() => {
    if (erro) {
      const alvo = findNodeHandle(foco.current);
      if (alvo) AccessibilityInfo.setAccessibilityFocus(alvo);
      AccessibilityInfo.announceForAccessibility(erro);
    }
    else if (carregando) AccessibilityInfo.announceForAccessibility('Interpretando a solicitação.');
  }, [erro, carregando]);
  if (carregando) return <Cartao>
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <ActivityIndicator />
      <ThemedText accessibilityLiveRegion="polite">Interpretando a solicitação…</ThemedText>
    </View>
    <Botao titulo="Cancelar geração" agir={cancelar} secundario />
  </Cartao>;
  return erro ? <Cartao>
    <View ref={foco} accessible accessibilityLabel={erro} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <ThemedText>{erro}</ThemedText>
    </View>
    <Botao titulo="Tentar novamente" agir={repetir} bloqueado={repetirBloqueado} secundario />
  </Cartao> : null;
}
