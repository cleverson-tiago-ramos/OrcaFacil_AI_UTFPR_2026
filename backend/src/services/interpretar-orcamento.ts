import { extracaoSchema } from '../ia/structured-output.ts';
import { RespostaProvedorInvalida } from '../ia/gemini-provider.ts';
import type { Provedor } from '../ia/provider.ts';
import { evidenciasValidas } from '../validation/evidencias.ts';
import { respostaSchema, type EntradaInterpretacao } from '../validation/interpretacoes.ts';
import { minimizar } from '../validation/privacidade.ts';
import { classificar, type Parametros } from './correspondencias.ts';
import { criarRecuperacao } from './recuperacao.ts';

export class FalhaInterpretacao extends Error {
  readonly status: number;
  readonly codigo: string;
  constructor(status: number, codigo: string) {
    super(codigo);
    this.status = status;
    this.codigo = codigo;
  }
}

async function comPrazo<T>(executar: (signal: AbortSignal) => Promise<T>, total: AbortSignal, ms: number): Promise<T> {
  const signal = AbortSignal.any([total, AbortSignal.timeout(ms)]);
  if (signal.aborted) throw new FalhaInterpretacao(504, 'TEMPO_LIMITE');
  let cancelar: () => void = () => undefined;
  const interrupcao = new Promise<never>((_, reject) => {
    cancelar = () => reject(new FalhaInterpretacao(504, 'TEMPO_LIMITE'));
    signal.addEventListener('abort', cancelar, { once: true });
  });
  try {
    return await Promise.race([executar(signal), interrupcao]);
  } catch (erro) {
    if (signal.aborted) throw new FalhaInterpretacao(504, 'TEMPO_LIMITE');
    if (erro instanceof RespostaProvedorInvalida) throw new FalhaInterpretacao(502, 'RESPOSTA_IA_INVALIDA');
    throw new FalhaInterpretacao(503, 'IA_INDISPONIVEL');
  } finally {
    signal.removeEventListener('abort', cancelar);
  }
}

export function criarInterpretador(provedor: Provedor, versao: string, calibracao: Parametros | null, prazos = [12000, 5000, 7000]) {
  const recuperar = criarRecuperacao(provedor, versao);
  return async (entrada: EntradaInterpretacao, requisicaoId: string, cancelamento: AbortSignal) => {
    const solicitacao = minimizar(entrada.solicitacao);
    const catalogo = entrada.catalogo.map(s => ({ ref: s.ref, nome: minimizar(s.nome)?.texto, descricao: minimizar(s.descricao)?.texto }));
    // O texto recebido deve já estar minimizado para manter a correspondência dos intervalos.
    if (!solicitacao || solicitacao.ocultas.length || catalogo.some(s => s.nome === undefined || !s.nome.trim() || s.descricao === undefined)) {
      throw new FalhaInterpretacao(422, 'REVISAO_PRIVACIDADE');
    }
    const total = AbortSignal.any([cancelamento, AbortSignal.timeout(prazos[0])]);
    const bruto = await comPrazo(s => provedor.extrair(solicitacao.texto, s), total, prazos[1]);
    const extraido = extracaoSchema.safeParse(bruto);
    if (!extraido.success || !evidenciasValidas(solicitacao.texto, extraido.data.ocorrencias)) {
      throw new FalhaInterpretacao(502, 'RESPOSTA_IA_INVALIDA');
    }
    const ocorrencias = extraido.data.ocorrencias;
    if (ocorrencias.length > 20) throw new FalhaInterpretacao(422, 'LIMITE_DE_OCORRENCIAS');
    const rankings = await comPrazo(s => recuperar(ocorrencias.map(o => [o.servicoSolicitado, o.contexto].filter(Boolean).join(' ')),
      catalogo.map(c => ({ ref: c.ref, nome: c.nome ?? '', descricao: c.descricao ?? '' })), s), total, prazos[2]);
    return respostaSchema.parse({
      requisicaoId,
      ocorrencias: ocorrencias.map((o, i) => ({ ...o, id: `o${i + 1}`, correspondencia: classificar(rankings[i], calibracao) })),
    });
  };
}
