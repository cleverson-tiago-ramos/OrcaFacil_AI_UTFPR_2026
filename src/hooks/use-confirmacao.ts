import { useState } from 'react';
import { AccessibilityInfo, Alert, Keyboard } from 'react-native';
import { bancoLocal } from '@/database/connection';
import { gerarId } from '@/database/id';
import { gravarOrcamento } from '@/database/orcamento-repository';
import { criarConfirmacao, type Origem } from '@/domain/orcamento/confirmacao';
import { moeda } from '@/domain/orcamento/financeiro';
import type { ItemRevisao } from '@/domain/orcamento/revisao';

export function useConfirmacao(origem: Origem) {
  const [fluxo] = useState(() => criarConfirmacao(origem));
  const [salvo, setSalvo] = useState<{ id: string; totalCentavos: number } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [status, setStatus] = useState('');

  function reiniciar() {
    fluxo.reiniciar();
    setSalvo(null);
    setStatus('');
  }

  function confirmar(itens: ItemRevisao[]) {
    const dialogo = fluxo.abrir(itens);
    if (!dialogo) return;
    Keyboard.dismiss();
    setStatus('');
    setOcupado(true);
    const cancelar = () => {
      dialogo.cancelar();
      setOcupado(false);
    };
    Alert.alert('Confirmar orçamento?', `Total a salvar: ${moeda(dialogo.totalCentavos)}.`, [
      { text: 'Continuar revisando', style: 'cancel', onPress: cancelar },
      { text: 'Confirmar e salvar', onPress: async () => {
        try {
          const registro = await dialogo.aceitar(
            async () => gerarId(await bancoLocal()),
            async dados => gravarOrcamento(await bancoLocal(), dados),
          );
          if (registro) {
            setSalvo({ id: registro.id, totalCentavos: registro.totalCentavos });
            AccessibilityInfo.announceForAccessibility('Orçamento confirmado e salvo.');
          }
        } catch {
          const mensagem = 'Não foi possível salvar. Confira os itens e tente novamente.';
          setStatus(mensagem);
          AccessibilityInfo.announceForAccessibility(mensagem);
        } finally {
          setOcupado(false);
        }
      } },
    ], { cancelable: false });
  }

  return { salvo, ocupado, status, setStatus, reiniciar, confirmar };
}
