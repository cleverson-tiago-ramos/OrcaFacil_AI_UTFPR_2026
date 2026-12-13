import { createHash } from 'node:crypto';
import { consulta, documento, vetorValido } from '../ia/embeddings.ts';
import { RespostaProvedorInvalida } from '../ia/gemini-provider.ts';
import type { Provedor } from '../ia/provider.ts';
import type { EntradaInterpretacao } from '../validation/interpretacoes.ts';

export function cosseno(a: number[], b: number[]): number {
  if (!vetorValido(a) || !vetorValido(b)) throw new Error('Vetor inválido.');
  const na = Math.hypot(...a), nb = Math.hypot(...b);
  return a.reduce((s, valor, i) => s + (valor / na) * (b[i] / nb), 0);
}

function nomeNormalizado(texto: string) {
  return texto.normalize('NFD').toLowerCase().replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ');
}

export function criarRecuperacao(provedor: Provedor, versao: string) {
  const cache = new Map<string, { vetor: number[]; expira: number }>();
  async function vetor(texto: string, signal: AbortSignal, salvar: boolean) {
    signal.throwIfAborted();
    const chave = createHash('sha256').update(`${versao}:768:v1:${texto}`).digest('hex');
    const anterior = cache.get(chave);
    if (salvar && anterior) {
      cache.delete(chave);
      if (anterior.expira > Date.now()) {
        cache.set(chave, anterior);
        return anterior.vetor;
      }
    }
    const novo = await provedor.incorporar(texto, signal);
    if (!vetorValido(novo)) throw new RespostaProvedorInvalida();
    if (salvar) {
      cache.set(chave, { vetor: novo, expira: Date.now() + 30 * 60000 });
      if (cache.size > 1000) {
        const primeiro = cache.keys().next().value;
        if (primeiro) cache.delete(primeiro);
      }
    }
    return novo;
  }
  return async (pedidos: string[], catalogo: EntradaInterpretacao['catalogo'], signal: AbortSignal) => {
    if (!pedidos.length) return [];
    const referencias: { ref: string; nome: string; vetor: number[] }[] = [];
    for (let i = 0; i < catalogo.length; i += 8) {
      const grupo = catalogo.slice(i, i + 8);
      referencias.push(...await Promise.all(grupo.map(async s => ({
        ref: s.ref, nome: nomeNormalizado(s.nome), vetor: await vetor(documento(s.nome, s.descricao), signal, true),
      }))));
    }
    const rankings = [];
    for (const pedido of pedidos) {
      const alvo = await vetor(consulta(pedido), signal, false);
      rankings.push(referencias.map(s => ({ ref: s.ref, escore: nomeNormalizado(pedido) === s.nome ? 1 : Math.min(1, Math.max(-1, cosseno(alvo, s.vetor))) }))
        .sort((a, b) => b.escore - a.escore || a.ref.localeCompare(b.ref)));
    }
    return rankings;
  };
}
