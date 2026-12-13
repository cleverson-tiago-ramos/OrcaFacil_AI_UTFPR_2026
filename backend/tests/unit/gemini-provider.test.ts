import assert from 'node:assert/strict';
import test from 'node:test';
import type { GoogleGenAI, GenerateContentParameters, EmbedContentParameters } from '@google/genai';
import { criarGemini } from '../../src/ia/gemini-provider.ts';
import { lerConfiguracao } from '../../src/config/env.ts';

test('SDK recebe geração estruturada, sinal e uma tentativa', async () => {
  const sinal = new AbortController().signal;
  let geracao: GenerateContentParameters | undefined;
  let embedding: EmbedContentParameters | undefined;
  const sdk = { models: {
    async generateContent(p: GenerateContentParameters) {
      geracao = p;
      return { text: '{"ocorrencias":[]}', candidates: [{ finishReason: 'STOP' }] };
    },
    async embedContent(p: EmbedContentParameters) {
      embedding = p;
      return { embeddings: [{ values: [1, ...Array(767).fill(0)] }] };
    },
  } } as unknown as Pick<GoogleGenAI, 'models'>;
  const provedor = criarGemini('sintetica', 'geracao', 'vetor', sdk);
  assert.deepEqual(await provedor.extrair('Pintar 2 m²', sinal, 'zero-shot'), { ocorrencias: [] });
  assert.equal((await provedor.incorporar('Pintura', sinal)).length, 768);
  assert.equal(geracao?.config?.abortSignal, sinal);
  assert.equal(geracao?.config?.responseMimeType, 'application/json');
  assert.equal(geracao?.config?.httpOptions?.retryOptions?.attempts, 1);
  assert.equal(embedding?.config?.outputDimensionality, 768);
  assert.equal(embedding?.config?.httpOptions?.retryOptions?.attempts, 1);
  assert.throws(() => lerConfiguracao({ NODE_ENV: 'production' }, 'mock'));
});
