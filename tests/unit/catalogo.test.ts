import assert from 'node:assert/strict';
import test from 'node:test';
import { servicoSchema } from '../../src/domain/orcamento/catalogo.ts';

test('preço ausente, negativo e zero sem gratuidade são distintos', () => {
  const base = { id: 's', nome: 'Pintura', descricao: '', codigoUnidade: 'm²', aceitaFracoes: true, gratuito: false };
  for (const precoCentavos of [undefined, -1, 0, 1.2]) assert.equal(servicoSchema.safeParse({ ...base, precoCentavos }).success, false);
  assert.ok(servicoSchema.safeParse({ ...base, gratuito: true, precoCentavos: 0 }).success);
  assert.ok(servicoSchema.safeParse({ ...base, precoCentavos: 1001 }).success);
});
