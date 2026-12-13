import assert from 'node:assert/strict';
import test from 'node:test';
import { iniciarItemManual, mesmoServico } from '../../src/domain/orcamento/item-manual.ts';
import { analisarProposta } from '../../src/domain/orcamento/revisao.ts';
import { servicoTeste } from '../integration/sqlite-catalogo.test.ts';

test('manual cria linhas independentes, sem evidências, e arredonda por linha', () => {
  const a = iniciarItemManual('a', servicoTeste);
  const b = iniciarItemManual('b', servicoTeste);
  assert.equal(a.quantidade, '1');
  assert.equal(a.unidade, servicoTeste.codigoUnidade);
  assert.equal(a.unidadeAssumida, false);
  assert.equal(a.trecho, '');
  assert.deepEqual(a.candidatos, []);
  assert.notEqual(a.id, b.id);
  const itens = [{ ...a, quantidade: '0,5' }, { ...b, quantidade: '0.5' }];
  assert.equal(analisarProposta(itens).totalCentavos, 1002);
  assert.equal(analisarProposta(itens.slice(1)).totalCentavos, 501);
  assert.equal(analisarProposta([]).podeConfirmar, false);
});

test('reajuste e indisponibilidade preservam snapshot até nova inclusão', () => {
  const original = { ...servicoTeste, precoCentavos: 10000 };
  const linha = iniciarItemManual('a', original);
  original.precoCentavos = 12000;
  assert.ok(linha.snapshot);
  assert.equal(mesmoServico(linha.snapshot, original), false);
  assert.equal(mesmoServico(linha.snapshot, null), false);
  assert.equal(analisarProposta([{ ...linha, quantidade: '2' }]).totalCentavos, 20000);
  const nova = iniciarItemManual('b', original);
  assert.equal(analisarProposta([{ ...nova, quantidade: '2' }]).totalCentavos, 24000);
});

test('manual herda validação de gratuito, frações, quantidade, subtotal e soma', () => {
  assert.throws(() => iniciarItemManual('x', { ...servicoTeste, precoCentavos: 0 }));
  const gratis = iniciarItemManual('g', { ...servicoTeste, precoCentavos: 0, gratuito: true });
  assert.equal(analisarProposta([gratis]).totalCentavos, 0);
  const item = iniciarItemManual('x', { ...servicoTeste, aceitaFracoes: false });
  for (const quantidade of ['', '0', '1,2', '-1', '1000000000', '0.0000001']) {
    const analise = analisarProposta([item, { ...item, id: 'invalido', quantidade }]);
    assert.equal(analise.podeConfirmar, false);
    assert.equal(analise.totalParcialCentavos, servicoTeste.precoCentavos);
  }
  const maximo = iniciarItemManual('m', { ...servicoTeste, precoCentavos: Number.MAX_SAFE_INTEGER });
  assert.equal(analisarProposta([maximo, item]).podeConfirmar, false);
  assert.equal(analisarProposta([{ ...maximo, quantidade: '2' }]).podeConfirmar, false);
});
