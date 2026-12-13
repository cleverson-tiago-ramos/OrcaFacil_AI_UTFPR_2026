import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizarBusca, periodo, DataInvalida } from '../../src/services/orcamentos/filtros.ts';

test('busca ignora acentos, caixa e extremos, preservando símbolos literais', () => {
  assert.equal(normalizarBusca('  InstalaÇÃO 10%_ '), 'instalacao 10%_');
  assert.equal(normalizarBusca('  '), '');
});

test('limites civis locais, inclusive último dia e virada de ano', () => {
  assert.deepEqual(periodo({ inicio: '31/12/2026', fim: '31/12/2026' }), {
    inicio: new Date(2026, 11, 31).toISOString(), fim: new Date(2027, 0, 1).toISOString(),
  });
  assert.equal(periodo({ fim: '29/02/2024' }).inicio, undefined);
  assert.equal(periodo({ inicio: '01/03/2025' }).fim, undefined);
  assert.throws(() => periodo({ inicio: '31/02/2026' }), DataInvalida);
  assert.throws(() => periodo({ fim: '09/12' }), DataInvalida);
  assert.throws(() => periodo({ inicio: '02/01/2026', fim: '01/01/2026' }), DataInvalida);
});
