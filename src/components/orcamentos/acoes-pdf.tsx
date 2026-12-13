import { useFocusEffect } from 'expo-router';
import { FileText, Share2, RefreshCw } from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState, type ElementRef } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { Botao } from '@/components/orcamento/controles';
import { ThemedText } from '@/components/themed-text';
import type { OrcamentoConfirmado } from '@/domain/orcamento/finalizar';
import { arquivoPdf } from '@/services/pdf/arquivo';
import { criarControlePdf, type AcaoPdf, type Ancora } from '@/services/pdf/controle';
import { gerarPdf } from '@/services/pdf/emissao';

const avisos = {
  gerado: 'PDF gerado neste dispositivo.',
  retorno: '',
  semLeitor: 'Não há visualizador de PDF disponível. Você ainda pode compartilhar o arquivo.',
  semSeletor: 'O compartilhamento não está disponível neste dispositivo. Tente novamente.',
  falhaGeracao: 'Não foi possível gerar o PDF. Tente novamente.',
  falhaAbrir: 'Não foi possível abrir o PDF. Tente novamente.',
  falhaCompartilhar: 'Não foi possível abrir o compartilhamento. Tente novamente.',
};

const andamento = {
  gerar: 'Gerando PDF…',
  abrir: 'Abrindo PDF…',
  compartilhar: 'Preparando o compartilhamento…',
};

export function AcoesPdf({ detalhe }: { detalhe: OrcamentoConfirmado }) {
  const [acao, definirAcao] = useState<AcaoPdf | null>(null);
  const [aviso, definirAviso] = useState('');
  const [gerado, definirGerado] = useState(false);
  const abrir = useRef<ElementRef<typeof View>>(null);
  const compartilhar = useRef<ElementRef<typeof View>>(null);
  const controle = useMemo(() => criarControlePdf(detalhe.id, {
    ...arquivoPdf,
    gerar: () => gerarPdf(detalhe),
  }), [detalhe]);

  useFocusEffect(useCallback(() => {
    definirAcao(null);
    definirAviso('');
    definirGerado(false);
    return controle.cancelar;
  }, [controle]));

  async function executar(tipo: AcaoPdf) {
    if (acao) return;
    definirAcao(tipo);
    definirAviso('');
    let ancora: Ancora | undefined;
    if (tipo === 'compartilhar' && Platform.OS === 'ios' && Platform.isPad && compartilhar.current) {
      const { x, y, width, height } = compartilhar.current.getBoundingClientRect();
      ancora = { x, y, width, height };
    }
    const resultado = await controle.executar(tipo, ancora);
    if (resultado === 'ignorado') return;
    definirAcao(null);
    definirGerado(resultado !== 'falhaGeracao');
    definirAviso(avisos[resultado]);
    if (resultado === 'retorno') {
      const alvo = tipo === 'compartilhar' ? compartilhar : abrir;
      requestAnimationFrame(() => {
        if (alvo.current) AccessibilityInfo.sendAccessibilityEvent(alvo.current, 'focus');
      });
    } else if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(avisos[resultado]);
    }
  }

  const ocupado = acao !== null;
  return <View style={{ gap: 10 }}>
    {gerado
      ? <Botao ref={abrir} titulo="Abrir PDF" icone={FileText} bloqueado={ocupado} agir={() => void executar('abrir')} />
      : <Botao titulo="Gerar PDF" icone={FileText} bloqueado={ocupado} agir={() => void executar('gerar')} />}
    <Botao ref={compartilhar} titulo="Compartilhar PDF" icone={Share2} secundario
      bloqueado={ocupado} agir={() => void executar('compartilhar')} />
    {gerado && <Botao titulo="Reemitir PDF" icone={RefreshCw} secundario
      bloqueado={ocupado} agir={() => void executar('gerar')} />}
    {(acao || aviso) && <ThemedText type="small" accessibilityLiveRegion="polite">
      {acao ? andamento[acao] : aviso}
    </ThemedText>}
  </View>;
}
