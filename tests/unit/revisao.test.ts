import assert from 'node:assert/strict';
import test from 'node:test';
import { associar, analisarProposta, reincluir } from '../../src/domain/orcamento/revisao.ts';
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

test('conta itens pendentes uma vez e mantém zero como subtotal válido', () => {
  const gratis = associar(itemTeste, capturarServico({ ...servicoTeste, gratuito: true, precoCentavos: 0 }));
  const resumo = analisarProposta([gratis, { ...itemTeste, id: 'outro', quantidade: '' }]);
  assert.equal(resumo.itensPendentes, 1);
  assert.equal(resumo.totalParcialCentavos, 0);
  assert.equal(analisarProposta([gratis]).itensPendentes, 0);
  assert.equal(analisarProposta([]).podeConfirmar, false);
});

test('reinclusão descarta o preço e a unidade assumida até nova escolha', () => {
  const anterior = associar(itemTeste, capturarServico(servicoTeste));
  const novo = reincluir(anterior);
  assert.equal(novo.snapshot, null);
  assert.equal(novo.unidade, null);
  assert.equal(analisarProposta([novo]).podeConfirmar, false);
  const atual = associar(novo, capturarServico({ ...servicoTeste, precoCentavos: 1200 }));
  assert.equal(analisarProposta([atual]).totalCentavos, 600);
  assert.equal(reincluir({ ...anterior, unidadeAssumida: false, unidade: 'm²' }).unidade, 'm²');
});
