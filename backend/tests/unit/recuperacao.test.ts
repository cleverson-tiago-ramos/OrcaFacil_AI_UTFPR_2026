import assert from 'node:assert/strict';
import test from 'node:test';
import { classificar } from '../../src/services/correspondencias.ts';
import { cosseno, criarRecuperacao } from '../../src/services/recuperacao.ts';
import { falso } from '../fakes/gemini.ts';

test('cosseno, empates e limiares mantêm fallback manual', () => {
  assert.equal(cosseno([1, ...Array(767).fill(0)], [0, 1, ...Array(766).fill(0)]), 0);
  const config = { piso: .3, limiar: .8, margem: .1 };
  const primeiro = { ref: 'a', escore: .95 };
  assert.equal(classificar([primeiro], null).estado, 'ambigua');
  assert.equal(classificar([primeiro], config).estado, 'inequivoca');
  assert.equal(classificar([primeiro, { ...primeiro, ref: 'b' }], config).estado, 'ambigua');
  assert.equal(classificar([{ ...primeiro, escore: .7 }], config).estado, 'ambigua');
  assert.equal(classificar([{ ...primeiro, escore: .1 }], config).estado, 'inexistente');
});

test('cache só reaproveita vetores de documentos, nunca referências de outro pedido', async () => {
  const fake = falso();
  const recuperar = criarRecuperacao(fake.provedor, 'teste');
  const s = new AbortController().signal;
  await recuperar(['Pintura'], [{ ref:'a', nome:'Pintura', descricao:'' }], s);
  const rankings = await recuperar(['Pintura'], [{ ref:'b', nome:'Pintura', descricao:'' }], s);
  assert.deepEqual(rankings[0].map(c => c.ref), ['b']);
  assert.equal(fake.chamadas.embeddings, 3);
});
