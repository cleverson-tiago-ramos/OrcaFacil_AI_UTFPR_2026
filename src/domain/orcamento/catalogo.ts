import { z } from 'zod';

export const unidades = ['un', 'm', 'm²', 'm³', 'h', 'diária', 'kg', 'L', 'serviço'] as const;
export const unidadeSchema = z.enum(unidades);
export type Unidade = z.infer<typeof unidadeSchema>;

export const servicoSchema = z.strictObject({
  id: z.string().min(1),
  nome: z.string().trim().min(1).max(100),
  descricao: z.string().trim().max(300),
  codigoUnidade: unidadeSchema,
  aceitaFracoes: z.boolean(),
  gratuito: z.boolean(),
  precoCentavos: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
}).refine(s => s.gratuito === (s.precoCentavos === 0), 'Preço zero exige gratuidade explícita.');

export type Servico = z.infer<typeof servicoSchema>;

export function lerPreco(texto: string): number {
  if (!/^\d{1,14}(?:[,.]\d{1,2})?$/.test(texto.trim())) throw new Error('Informe um preço válido com até duas casas.');
  const [inteiro, fracao = ''] = texto.trim().split(/[,.]/);
  const centavos = BigInt(inteiro) * 100n + BigInt(fracao.padEnd(2, '0'));
  if (centavos > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Preço acima do limite.');
  return Number(centavos);
}
