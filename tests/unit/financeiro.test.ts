import assert from 'node:assert/strict';
import test from 'node:test';
import { subtotal, total } from '../../src/domain/orcamento/financeiro.ts';
import { normalizarQuantidade } from '../../src/domain/orcamento/quantidade.ts';

test('HALF_UP por linha, seis casas e precisão intermediária', () => {
  assert.deepEqual(['0.4', '0.5', '0.6'].map(q => subtotal(1001, q)), [400, 501, 601]);
  assert.equal(total([501, 501]), 1002);
  assert.equal(subtotal(Number.MAX_SAFE_INTEGER, '0.999999'), 9007190247541736);
  assert.equal(normalizarQuantidade('0,000001'), '0.000001');
  for (const q of ['0', '-1', '1e3', '0.0000001', '1000000000']) assert.throws(() => normalizarQuantidade(q));
  assert.throws(() => subtotal(Number.MAX_SAFE_INTEGER, '2'));
  assert.throws(() => total([Number.MAX_SAFE_INTEGER, 1]));
});
