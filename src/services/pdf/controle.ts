export type Pdf = { id: string; uri: string; paginas: number; emitidoEm: string };
export type Ancora = { x: number; y: number; width: number; height: number };
export type AcaoPdf = 'gerar' | 'abrir' | 'compartilhar';
export type OperacoesPdf = {
  gerar: () => Promise<Pdf>;
  legivel: (uri: string) => boolean;
  podeAbrir: (uri: string) => Promise<boolean>;
  podeCompartilhar: () => Promise<boolean>;
  abrir: (uri: string) => Promise<void>;
  compartilhar: (uri: string, ancora?: Ancora) => Promise<void>;
};

export function criarControlePdf(id: string, operacoes: OperacoesPdf) {
  let cache: Pdf | undefined;
  let ativa: symbol | null = null;

  async function executar(acao: AcaoPdf, ancora?: Ancora) {
    if (ativa) return 'ignorado';
    const tentativa = Symbol();
    ativa = tentativa;
    try {
      if (acao === 'gerar' || !cache || !operacoes.legivel(cache.uri)) {
        cache = undefined;
        const novo = await operacoes.gerar();
        if (ativa !== tentativa) return 'ignorado';
        if (novo.id !== id || !operacoes.legivel(novo.uri)) return 'falhaGeracao';
        cache = novo;
      }
      if (acao === 'gerar') return 'gerado';
      const { uri } = cache;
      try {
        const compartilhar = acao === 'compartilhar';
        const disponivel = await (compartilhar ? operacoes.podeCompartilhar() : operacoes.podeAbrir(uri));
        if (ativa !== tentativa) return 'ignorado';
        if (!disponivel) return compartilhar ? 'semSeletor' : 'semLeitor';
        if (compartilhar) await operacoes.compartilhar(uri, ancora);
        else await operacoes.abrir(uri);
        // O fechamento do seletor não comprova entrega ao destino.
        return ativa === tentativa ? 'retorno' : 'ignorado';
      } catch {
        if (ativa !== tentativa) return 'ignorado';
        return acao === 'abrir' ? 'falhaAbrir' : 'falhaCompartilhar';
      }
    } catch {
      return ativa === tentativa ? 'falhaGeracao' : 'ignorado';
    } finally {
      if (ativa === tentativa) ativa = null;
    }
  }

  return { executar, cancelar: () => { ativa = null; } };
}
