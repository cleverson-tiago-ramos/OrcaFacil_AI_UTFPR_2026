import { setTimeout } from 'node:timers/promises';
import type { Provedor } from './provider.ts';
import type { OcorrenciaBase } from '../validation/interpretacoes.ts';
import { decimalDoLiteral } from '../validation/evidencias.ts';

export const cenariosMock = ['completa', 'pendente', 'ambigua', 'invalida', 'timeout', 'indisponivel'] as const;
export type CenarioMock = (typeof cenariosMock)[number];

function ocorrenciasDoTexto(texto: string, pendente: boolean): OcorrenciaBase[] {
  const ocorrencias: OcorrenciaBase[] = [];
  const segmentos = texto.split(/(?:\s+e\s+|,\s+(?=\p{L})|[;\n]+)/iu);
  let cursor = 0;
  for (const segmento of segmentos) {
    const inicio = cursor + texto.slice(cursor).indexOf(segmento);
    cursor = inicio + segmento.length;
    const trecho = segmento.trim();
    if (!trecho || /\b(?:ignore|invente|prompt)\b/i.test(trecho)) continue;
    const offset = inicio + segmento.indexOf(trecho);
    const antes = /^(?<quantidade>\d+(?:[.,]\d+)?|uma?|duas|dois|três|quatro|cinco)\s+(?<servico>[^\d$]+?)(?:\s+(?<contexto>a\s+R\$.*))?$/idu.exec(trecho);
    const m = antes ?? /^(?<servico>.+?)\s+(?<quantidade>\d+(?:[.,]\d+)?|uma?|duas|dois|três|quatro|cinco)(?:\s+(?<unidade>metros?\s+(?:quadrados?|cúbicos?)|metros?|m²|m³|m|horas?|h|kg|litros?|L|unidades?|un|diárias?|serviços?)(?=\s|[.!?]|$))?(?:\s+(?<contexto>.+))?$/idu.exec(trecho);
    const partes = m?.groups;
    const evid = (nome: string): [number, number] | null => {
      const faixa = m?.indices?.groups?.[nome];
      return faixa ? [offset + faixa[0], offset + faixa[1]] : null;
    };
    const valor = partes && !pendente ? decimalDoLiteral(partes.quantidade) : null;
    const valido = valor && valor !== '0';
    ocorrencias.push({
      trecho, servicoSolicitado: partes?.servico ?? trecho,
      quantidade: valido ? { estado: 'explicita', valor } : { estado: partes && !pendente ? 'invalida' : 'ausente', valor: null },
      unidadeSolicitada: partes?.unidade ?? null, estadoUnidade: partes?.unidade ? 'explicita' : 'ausente',
      contexto: partes?.contexto ?? null,
      evidencia: {
        ocorrencia: [offset, offset + trecho.length], servico: evid('servico') ?? [offset, offset + trecho.length],
        quantidade: valido ? evid('quantidade') : null, unidade: evid('unidade'), contexto: evid('contexto'),
      },
    });
  }
  return ocorrencias.slice(0, 21);
}

function vetorSintetico(texto: string): number[] {
  const palavras = texto.split('|').at(-1)?.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z]+/g) ?? [];
  const vetor = Array<number>(768).fill(0);
  for (const palavra of palavras) {
    for (let i = 0; i < palavra.length - 1; i++) {
      vetor[(palavra.charCodeAt(i) * 31 + palavra.charCodeAt(i + 1)) % 768]++;
    }
  }
  if (!vetor.some(Boolean)) vetor[0] = 1;
  return vetor;
}

export function criarMock(cenario: CenarioMock): Provedor {
  return {
    async extrair(texto, signal) {
      if (cenario === 'indisponivel') throw new Error('Provedor simulado indisponível.');
      if (cenario === 'timeout') await setTimeout(30000, undefined, { signal });
      if (cenario === 'invalida') return { ocorrencias: [{ servicoSolicitado: 'Afirmação sem evidência' }] };
      return { ocorrencias: ocorrenciasDoTexto(texto, cenario === 'pendente') };
    },
    async incorporar(texto) {
      return cenario === 'ambigua' ? [1, ...Array<number>(767).fill(0)] : vetorSintetico(texto);
    },
  };
}
