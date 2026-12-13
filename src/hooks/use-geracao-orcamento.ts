import { useEffect, useState } from 'react';
import { ErroInterpretacao } from '../services/interpretacoes-erros';
import { criarControleTentativas } from '../services/tentativas';

export function useGeracaoOrcamento() {
  const [controle] = useState(criarControleTentativas);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => () => controle.cancelar(), [controle]);

  async function gerar<T>(operacao: (signal: AbortSignal) => Promise<T>, receber: (resultado: T) => void) {
    const tentativa = controle.iniciar();
    if (!tentativa) return;
    setCarregando(true);
    setErro(null);
    const prazo = setTimeout(() => {
      if (!controle.valida(tentativa)) return;
      controle.cancelar();
      setCarregando(false);
      setErro(new ErroInterpretacao('TEMPO_LIMITE').message);
    }, 14000);
    try {
      const resultado = await operacao(tentativa.signal);
      if (controle.valida(tentativa)) receber(resultado);
    } catch (e) {
      if (controle.valida(tentativa)) setErro(e instanceof ErroInterpretacao ? e.message : new ErroInterpretacao('ERRO_INTERNO').message);
    } finally {
      clearTimeout(prazo);
      if (controle.valida(tentativa)) {
        controle.encerrar(tentativa);
        setCarregando(false);
      }
    }
  }
  function cancelar() {
    controle.cancelar();
    setCarregando(false);
  }
  return { gerar, cancelar, carregando, erro };
}
