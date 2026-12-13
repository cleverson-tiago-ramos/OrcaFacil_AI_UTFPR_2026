import assert from 'node:assert/strict';
import test from 'node:test';
import { consolidar } from '../../src/domain/orcamento/consolidacao.ts';
import { associar, analisarProposta } from '../../src/domain/orcamento/revisao.ts';
import { capturarServico } from '../../src/domain/orcamento/service-snapshot.ts';
import { servicoTeste } from '../integration/sqlite-catalogo.test.ts';
import { itemTeste } from '../helpers/item-teste.ts';

test('consolidação exige compatibilidade, preserva origens e recalcula HALF_UP', () => {
  const snapshot = capturarServico(servicoTeste);
  const a = associar({ ...itemTeste, contexto: 'sala' }, snapshot);
  const b = associar({ ...itemTeste, id: 'o2', contexto: 'cozinha' }, snapshot);
  assert.equal(analisarProposta([a, b]).totalCentavos, 1002);
  const novo = consolidar(a, b);
  assert.equal(novo.origens.length, 2);
  assert.equal(analisarProposta([novo]).totalCentavos, 1001);
  const s = capturarServico({ ...servicoTeste, aceitaFracoes: false });
  assert.throws(() => consolidar({ ...a, quantidade: '1' }, { ...b, quantidade: '1', snapshot: s }));
  assert.throws(() => consolidar(a, { ...b, snapshot: capturarServico({ ...servicoTeste, precoCentavos: 1100 }) }));
});
