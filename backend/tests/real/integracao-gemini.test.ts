import assert from 'node:assert/strict';
import test from 'node:test';
import { lerConfiguracao } from '../../src/config/env.ts';
import { criarGemini } from '../../src/ia/gemini-provider.ts';
import { criarInterpretador } from '../../src/services/interpretar-orcamento.ts';

test('ensaio explícito valida extração e embeddings reais com dados sintéticos', async () => {
  assert.equal(process.env.RUN_REAL_TESTS, '1');
  const config = lerConfiguracao(process.env, 'real');
  const provedor = criarGemini(config.chave!, config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL);
  const interpretar = criarInterpretador(provedor, config.GEMINI_EMBEDDING_MODEL, null);
  const resposta = await interpretar({
    solicitacao: 'Pintar 2,5 m² na cozinha', catalogo: [{ ref: 's1', nome: 'Pintura', descricao: 'Pintura de parede' }],
  }, 'ensaio', AbortSignal.timeout(12000));
  assert.equal(resposta.ocorrencias.length, 1);
  assert.equal(resposta.ocorrencias[0].quantidade.valor, '2.5');
});
