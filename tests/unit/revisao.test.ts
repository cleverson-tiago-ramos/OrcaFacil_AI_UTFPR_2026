import assert from 'node:assert/strict';
import test from 'node:test';
import { associar, analisarProposta } from '../../src/domain/orcamento/revisao.ts';
import { prepararConfirmacao } from '../../src/domain/orcamento/finalizar.ts';
import { capturarServico } from '../../src/domain/orcamento/service-snapshot.ts';
import { servicoTeste } from '../integration/sqlite-catalogo.test.ts';

import { itemTeste } from '../helpers/item-teste.ts';

test('pendência impede confirmação, unidade assumida e snapshot ficam locais', () => {
  assert.equal(analisarProposta([itemTeste]).podeConfirmar, false);
  const associado = associar(itemTeste, capturarServico(servicoTeste));
  assert.equal(associado.unidadeAssumida, true);
  assert.equal(analisarProposta([associado]).totalCentavos, 501);
  assert.throws(() => prepararConfirmacao('o1', [associado], false));
  assert.equal(prepararConfirmacao('o1', [associado], true).itens[0].snapshot.precoCentavos, 1001);
  const trocado = associar(associado, capturarServico({ ...servicoTeste, aceitaFracoes:false, precoCentavos:1500 }));
  assert.equal(analisarProposta([trocado]).podeConfirmar, false);
  assert.equal(associar(trocado, capturarServico(servicoTeste)).snapshot?.precoCentavos, 1001);
});
