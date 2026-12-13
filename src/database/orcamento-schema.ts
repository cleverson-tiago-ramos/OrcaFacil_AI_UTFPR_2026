import { z } from 'zod';
import { servicoSchema } from '../domain/orcamento/catalogo.ts';
import { subtotal, total } from '../domain/orcamento/financeiro.ts';
import { normalizarQuantidade } from '../domain/orcamento/quantidade.ts';

const centavos = z.int().nonnegative();
const identificador = z.string().min(1);
export const origemSchema = z.enum(['manual', 'inteligente']);
export const booleanoSql = z.union([z.literal(0), z.literal(1)]).transform(valor => valor === 1);
export const resumoSchema = z.strictObject({
  id: identificador,
  origem: origemSchema,
  confirmadoEm: z.iso.datetime(),
  totalCentavos: centavos,
});

const contexto = z.string().nullable();
const itemSchema = z.strictObject({
  id: identificador,
  ordem: z.int().nonnegative(),
  quantidade: z.string(),
  subtotalCentavos: centavos,
  unidadeAssumida: z.boolean(),
  contexto,
  snapshot: servicoSchema,
  origens: z.array(z.strictObject({ contexto, snapshot: servicoSchema })),
});

export const detalheSchema = resumoSchema.extend({
  itens: z.array(itemSchema).min(1),
}).refine(detalhe => {
  try {
    return detalhe.itens.every((item, ordem) => {
      const s = item.snapshot;
      return item.ordem === ordem && normalizarQuantidade(item.quantidade) === item.quantidade &&
        (s.aceitaFracoes || !item.quantidade.includes('.')) &&
        subtotal(s.precoCentavos, item.quantidade) === item.subtotalCentavos;
    }) && total(detalhe.itens.map(item => item.subtotalCentavos)) === detalhe.totalCentavos;
  } catch {
    return false;
  }
}, 'Valores ou quantidades inconsistentes no orçamento.');

export type Origem = z.infer<typeof origemSchema>;
export type Resumo = z.infer<typeof resumoSchema>;
export type Detalhe = z.infer<typeof detalheSchema>;
