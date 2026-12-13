import assert from 'node:assert/strict';
import test from 'node:test';
import { bancoTemporario, legadoV1 } from '../helpers/gestao-db.ts';
import { migrar } from '../../src/database/migrations.ts';
import { listarHistorico, obterDetalhe } from '../../src/database/consultas-orcamento.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';

test('histórico sem duplicatas usa nomes gravados, ordem UTC, limites locais e desempate por ID', async t => {
  const { db } = bancoTemporario(t);
  await db.execAsync(legadoV1);
  await migrar(db);
  const salvo = (await obterDetalhe(db, 'legado'))!;
  assert.equal(salvo.totalCentavos, 84750);
  assert.equal(salvo.itens[0].snapshot.precoCentavos, 2500);
  assert.equal(await obterDetalhe(db, 'ausente'), null);
  await gravarOrcamento(db, { ...salvo, id: 'AAA', confirmadoEm: '2026-12-12T12:00:00.000Z', origem: 'manual' });
  const ids = async (filtro = {}) => (await listarHistorico(db, filtro)).map(r => r.id);
  assert.deepEqual(await ids(), ['repetido', 'AAA', 'legado']);
  assert.deepEqual(await ids({ texto: ' mesmo SERvico ' }), ['repetido']);
  assert.deepEqual(await ids({ texto: 'lega' }), ['legado']);
  assert.deepEqual(await ids({ texto: 'instalacao', origem: 'manual' }), ['AAA']);
  for (const texto of ['%', '_', "a' OR 1=1", 'pintura nova']) assert.deepEqual(await ids({ texto }), []);
  const data = new Date(2026, 11, 15, 23, 59, 59, 999);
  await gravarOrcamento(db, { ...salvo, id: 'fim', confirmadoEm: data.toISOString() });
  await gravarOrcamento(db, { ...salvo, id: 'dia', confirmadoEm: new Date(+data + 1).toISOString() });
  assert.deepEqual(await ids({ inicio: '15/12/2026', fim: '15/12/2026' }), ['fim']);
  assert.deepEqual(await ids({ inicio: '16/12/2026' }), ['dia']);
  assert.equal((await ids({ fim: '15/12/2026' })).length, 4);
  await db.runAsync("UPDATE itens_orcamento SET origens = 'inválido' WHERE orcamento_id = 'legado'");
  await assert.rejects(obterDetalhe(db, 'legado'));
});

test('100 orçamentos de três itens requerem uma única consulta por filtro', async t => {
  const { db } = bancoTemporario(t);
  await db.execAsync(legadoV1);
  await migrar(db);
  const salvo = (await obterDetalhe(db, 'legado'))!;
  for (let i = 1; i <= 98; i++) await gravarOrcamento(db, { ...salvo, id: String(i) });
  const leituras = t.mock.method(db, 'getAllAsync');
  const individuais = t.mock.method(db, 'getFirstAsync');
  assert.equal((await listarHistorico(db, { texto: 'piso' })).length, 99);
  assert.equal(leituras.mock.callCount(), 1);
  assert.equal(individuais.mock.callCount(), 0);
});
