import assert from 'node:assert/strict';
import test from 'node:test';
import { criarControleTentativas, decidirDescarte } from '../../src/services/tentativas.ts';

test('controle bloqueia chamadas simultâneas e invalida respostas tardias', () => {
  const c = criarControleTentativas();
  const a = c.iniciar()!;
  assert.equal(c.iniciar(), null);
  c.cancelar();
  const b = c.iniciar()!;
  c.encerrar(a);
  assert.ok(a.signal.aborted);
  assert.equal(c.valida(a), false);
  assert.equal(c.valida(b), true);
});


test('cancelar a saída preserva o pedido; confirmar invalida a tentativa antes de sair', () => {
  const c = criarControleTentativas();
  const tentativa = c.iniciar()!;
  let pedido = 'Pintar 2 m²';
  let saiu = false;
  const descartar = () => { pedido = ''; c.cancelar(); };
  const sair = () => { assert.ok(tentativa.signal.aborted); saiu = true; };
  decidirDescarte(false, descartar, sair);
  assert.equal(pedido, 'Pintar 2 m²');
  assert.equal(saiu, false);
  decidirDescarte(true, descartar, sair);
  assert.equal(pedido, '');
  assert.ok(saiu);
});
