export function criarControleTentativas() {
  let atual: AbortController | null = null;
  return {
    iniciar() {
      if (atual) return null;
      atual = new AbortController();
      return atual;
    },
    valida(tentativa: AbortController) { return atual === tentativa; },
    encerrar(tentativa: AbortController) {
      if (atual === tentativa) atual = null;
    },
    cancelar() {
      const anterior = atual;
      atual = null;
      anterior?.abort();
    },
  };
}

export function decidirDescarte(confirmado: boolean, descartar: () => void, sair: () => void) {
  if (confirmado) {
    descartar();
    sair();
  }
}
