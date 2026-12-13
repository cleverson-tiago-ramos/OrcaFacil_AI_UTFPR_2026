import type { Servico } from '../domain/orcamento/catalogo.ts';
import { evidenciasValidas } from './evidencias-originais.ts';
import { ErroInterpretacao } from './interpretacoes-erros.ts';
import { entradaSchema, erroSchema, respostaSchema } from './interpretacoes-schema.ts';
import { minimizar } from './privacidade.ts';

export async function interpretar(texto: string, catalogo: Servico[], url: string, signal: AbortSignal, transporte = fetch) {
  const limpo = minimizar(texto);
  const referencias = new Map(catalogo.map((s, i) => [`s${i + 1}`, s]));
  const servicos = [...referencias].map(([ref, s]) => ({ ref, nome: minimizar(s.nome)?.texto, descricao: minimizar(s.descricao)?.texto }));
  if (!limpo || servicos.some(s => !s.nome?.trim() || s.descricao === undefined)) throw new ErroInterpretacao('REVISAO_PRIVACIDADE');
  const entrada = entradaSchema.safeParse({ solicitacao: limpo.texto, catalogo: servicos });
  if (!entrada.success) throw new ErroInterpretacao('ENTRADA_INVALIDA');
  let resposta: Response;
  try {
    resposta = await transporte(`${url.replace(/\/+$/, '')}/v1/orcamentos/interpretacoes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entrada.data), signal,
    });
  } catch {
    throw new ErroInterpretacao(signal.aborted ? 'TEMPO_LIMITE' : 'REDE');
  }
  const corpo: unknown = await resposta.json().catch(() => undefined);
  if (!resposta.ok) {
    const erro = erroSchema.safeParse(corpo);
    throw new ErroInterpretacao(erro.success ? erro.data.erro.codigo : 'ERRO_INTERNO');
  }
  const resultado = respostaSchema.safeParse(corpo);
  if (!resultado.success || !evidenciasValidas(limpo.texto, resultado.data.ocorrencias, texto, limpo.ocultas) ||
    resultado.data.ocorrencias.some(o => o.correspondencia.candidatos.some(r => !referencias.has(r)))) {
    throw new ErroInterpretacao('RESPOSTA_IA_INVALIDA');
  }
  return { ocorrencias: resultado.data.ocorrencias, referencias };
}
