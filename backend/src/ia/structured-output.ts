import { decimalDoLiteral } from '../validation/evidencias.ts';
import { z } from 'zod';
import { ocorrenciaBase } from '../validation/interpretacoes.ts';

const ocorrenciaProvedor = ocorrenciaBase.extend({
  quantidade: z.preprocess((quantidade) => {
    if (typeof quantidade !== 'object' || quantidade === null || !('valor' in quantidade)) return quantidade;
    const valor = quantidade.valor;
    if (typeof valor !== 'string' || valor.length > 2000 || !/^\d+(?:[.,]\d+)?$/.test(valor)) return quantidade;
    return { ...quantidade, valor: decimalDoLiteral(valor) };
  }, ocorrenciaBase.shape.quantidade),
});

export const extracaoSchema = z.strictObject({ ocorrencias: z.array(ocorrenciaProvedor).max(21) });
const intervalo = { type: 'array', items: { type: 'integer' } };
const anulavel = (schema: { type: string }) => ({ ...schema, type: [schema.type, 'null'] });
const texto = { type: 'string' };
const objeto = (properties: Record<string, object>) => ({
  type: 'object', properties, required: Object.keys(properties), additionalProperties: false,
});

export const estruturaExtracao = objeto({
  ocorrencias: {
    type: 'array', items: objeto({
      servicoSolicitado: texto, trecho: texto, contexto: anulavel(texto),
      estadoUnidade: { type: 'string', enum: ['explicita', 'ausente', 'ambigua'] },
      unidadeSolicitada: anulavel(texto),
      quantidade: objeto({
        estado: { type: 'string', enum: ['explicita', 'ausente', 'ambigua', 'invalida'] },
        valor: anulavel(texto),
      }),
      evidencia: objeto({
        ocorrencia: intervalo, servico: intervalo, quantidade: anulavel(intervalo),
        unidade: anulavel(intervalo), contexto: anulavel(intervalo),
      }),
    }),
  },
});
