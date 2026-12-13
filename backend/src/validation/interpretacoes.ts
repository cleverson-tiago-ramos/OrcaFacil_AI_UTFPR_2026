import { z } from 'zod';

const texto = z.string().min(1).max(2000).refine(t => Boolean(t.trim()));
const ref = z.string().regex(/^[a-zA-Z0-9_-]{1,36}$/);
const intervalo = z.tuple([z.number().int().min(0), z.number().int().min(1)]).refine(([a, b]) => a < b);
const quantidade = z.strictObject({
  estado: z.enum(['explicita', 'ausente', 'ambigua', 'invalida']),
  valor: z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d*[1-9])?$/).max(2000).nullable(),
}).refine(q => q.estado === 'explicita' ? q.valor !== null && q.valor !== '0' : q.valor === null);

export const entradaSchema = z.strictObject({
  solicitacao: texto,
  catalogo: z.array(z.strictObject({ ref, nome: texto.max(100), descricao: z.string().max(300) })).min(1).max(100),
}).refine(e => new Set(e.catalogo.map(s => s.ref)).size === e.catalogo.length);

export const ocorrenciaBase = z.strictObject({
  servicoSolicitado: texto,
  trecho: texto,
  quantidade,
  unidadeSolicitada: texto.nullable(),
  estadoUnidade: z.enum(['explicita', 'ausente', 'ambigua']),
  contexto: texto.nullable(),
  evidencia: z.strictObject({
    ocorrencia: intervalo, servico: intervalo, quantidade: intervalo.nullable(),
    unidade: intervalo.nullable(), contexto: intervalo.nullable(),
  }),
});

export const ocorrenciaSchema = ocorrenciaBase.extend({
  id: texto,
  correspondencia: z.strictObject({
    estado: z.enum(['inequivoca', 'ambigua', 'inexistente']),
    candidatos: z.array(ref).max(3),
  }).refine(c => new Set(c.candidatos).size === c.candidatos.length &&
    (c.estado === 'inequivoca' ? c.candidatos.length === 1 : c.estado === 'ambigua' ? c.candidatos.length > 0 : c.candidatos.length === 0)),
});

export const respostaSchema = z.strictObject({
  requisicaoId: texto,
  ocorrencias: z.array(ocorrenciaSchema).max(20),
}).refine(r => new Set(r.ocorrencias.map(o => o.id)).size === r.ocorrencias.length);

export const erroSchema = z.strictObject({
  requisicaoId: texto, erro: z.strictObject({ codigo: texto }),
});

export type EntradaInterpretacao = z.infer<typeof entradaSchema>;
export type OcorrenciaBase = z.infer<typeof ocorrenciaBase>;
export type Ocorrencia = z.infer<typeof ocorrenciaSchema>;
export type RespostaInterpretacao = z.infer<typeof respostaSchema>;
