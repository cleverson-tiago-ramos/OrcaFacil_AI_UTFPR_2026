import assert from 'node:assert/strict';
import test from 'node:test';
import { bancoTemporario, legadoV1 } from '../helpers/gestao-db.ts';
import { migrar } from '../../src/database/migrations.ts';
import { lerPainel, obterDetalhe } from '../../src/database/consultas-orcamento.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';

test('painel agrega uma vez por confirmação e usa só duas leituras até com 100 registros', async t => {
  const { db } = bancoTemporario(t);
  await db.execAsync(legadoV1);
  await migrar(db);
  await db.runAsync("DELETE FROM itens_orcamento WHERE orcamento_id='repetido'");
  await db.runAsync("DELETE FROM orcamentos WHERE id='repetido'");
  const salvo = (await obterDetalhe(db, 'legado'))!;
  const manual = { ...salvo, id: 'manual', origem: 'manual' as const };
  await gravarOrcamento(db, manual);
  await gravarOrcamento(db, manual);
  const dois = await lerPainel(db);
  assert.equal(dois.quantidadeOrcamentos, 2);
  assert.equal(dois.valorOrcado, 169500);
  assert.equal(dois.quantidadeServicos, 1);
  await db.runAsync('DELETE FROM servicos');
  for (let i=1; i<=98; i++) {
    await gravarOrcamento(db, { ...salvo, id: String(i), confirmadoEm: new Date(Date.UTC(2026,11,15,0,i)).toISOString() });
    if (i===4) assert.equal((await lerPainel(db)).recentes.length, 5);
  }
  const listas = t.mock.method(db, 'getAllAsync');
  const individuais = t.mock.method(db, 'getFirstAsync');
  const painel = await lerPainel(db);
  assert.equal(painel.quantidadeServicos, 0);
  assert.equal(painel.valorOrcado, 8475000);
  assert.deepEqual(painel.recentes.map(r => r.id), ['98','97','96','95','94']);
  assert.equal(listas.mock.callCount()+individuais.mock.callCount(), 2);
});

test('painel diferencia vazio, gratuito e soma fora do limite', async t => {
  const { db } = bancoTemporario(t);
  await migrar(db);
  assert.deepEqual(await lerPainel(db), { quantidadeOrcamentos: 0, quantidadeServicos: 0, valorOrcado: 0, recentes: [] });
  const incluir = (id: string, valor: number) => db.runAsync(
    'INSERT INTO orcamentos(id, confirmado_em, total_centavos, origem) VALUES(?, ?, ?, ?)', id, new Date().toISOString(), valor, 'manual');
  await incluir('gratis',0);
  assert.equal((await lerPainel(db)).quantidadeOrcamentos, 1);
  await incluir('max',Number.MAX_SAFE_INTEGER);
  await incluir('mais',1);
  const painel = await lerPainel(db);
  assert.equal(painel.valorOrcado, null);
  assert.equal(painel.recentes.length, 3);
});
