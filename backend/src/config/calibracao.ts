import { readFileSync } from 'node:fs';
import { versaoPrompt } from '../ia/prompt-builder.ts';
import { z } from 'zod';

const parametros = z.object({ piso: z.number().min(-1).max(1), limiar: z.number().min(-1).max(1), margem: z.number().min(0).max(2) })
  .refine(p => p.piso <= p.limiar);

export function lerCalibracao(geracao: string, embedding: string) {
  const resultado = z.object({
    aprovado: z.literal(true), geracao: z.literal(geracao), embedding: z.literal(embedding),
    versao: z.literal(versaoPrompt), dimensoes: z.literal(768), estrategia: z.literal('few-shot'), parametros,
    incorretas: z.literal(0), cobertura: z.number().min(0.8).max(1),
  });
  try {
    return resultado.parse(JSON.parse(readFileSync(new URL('./calibracao.json', import.meta.url), 'utf8'))).parametros;
  } catch {
    return null;
  }
}
