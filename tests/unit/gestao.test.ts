import assert from 'node:assert/strict';
import test from 'node:test';
import { migrar } from '../../src/database/migrations.ts';
import { gravarOrcamento, obterDetalhe } from '../../src/database/orcamento-repository.ts';
import { bancoTemporario, legadoV1 } from '../helpers/gestao-db.ts';
import { verificarMigracao } from '../integration/migracao-v2.test.ts';
import { verificarGravacaoOrigem } from '../integration/gravacao-origem.test.ts';

test('fixture congelada v1 mantém preço anterior após reabrir arquivo temporário', async t => {
  const banco = bancoTemporario(t);
  await banco.db.execAsync(legadoV1);
  const db = banco.reabrir();
  assert.equal((await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version, 1);
  assert.equal((await db.getFirstAsync<{ preco_centavos: number }>(
    "SELECT preco_centavos FROM itens_orcamento WHERE orcamento_id = 'legado' AND id = 'a'",
  ))?.preco_centavos, 2500);
});

test('v1 → v2 preserva todos os campos, exige FK e desfaz incremento interrompido', async t => {
  const banco = bancoTemporario(t);
  await verificarMigracao(banco.db, legadoV1);
  const registro = await banco.reabrir().getFirstAsync<{ origem: string }>("SELECT origem FROM orcamentos WHERE id='legado'");
  assert.equal(registro?.origem, 'inteligente');
});

test('banco novo aceita confirmação idempotente, rejeita colisão e desfaz gravação parcial', async t => {
  const banco = bancoTemporario(t);
  await verificarGravacaoOrigem(banco.db);
  const registro = await banco.reabrir().getFirstAsync<{ origem: string }>("SELECT origem FROM orcamentos WHERE id='origem-manual'");
  assert.equal(registro?.origem, 'manual');
});

test('migração recusa estrutura v1 ou v2 incompatível sem recriar dados', async t => {
  const { db } = bancoTemporario(t);
  await db.execAsync(legadoV1);
  await db.execAsync('ALTER TABLE itens_orcamento RENAME COLUMN origens TO campo_antigo');
  for (const versao of [1, 2]) {
    await db.execAsync(`PRAGMA user_version=${versao}`);
    await assert.rejects(migrar(db));
    const atual = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    assert.equal(atual?.user_version, versao);
    assert.equal((await db.getAllAsync('SELECT campo_antigo FROM itens_orcamento')).length, 5);
  }
});

test('confirmações simultâneas mantêm o orçamento único e leitura rejeita snapshot inválido', async t => {
  const { db } = bancoTemporario(t);
  await db.execAsync(legadoV1);
  await migrar(db);
  const legado = await obterDetalhe(db, 'legado');
  assert.ok(legado);
  assert.equal(legado.itens[0].origens.length, 2);
  const novo = { ...legado, id: 'concorrente' };
  await Promise.all([gravarOrcamento(db, novo), gravarOrcamento(db, novo)]);
  assert.deepEqual(await obterDetalhe(db, novo.id), novo);
  await db.runAsync('UPDATE itens_orcamento SET aceita_fracoes=2 WHERE orcamento_id=?', novo.id);
  await assert.rejects(obterDetalhe(db, novo.id));
  await db.runAsync('UPDATE orcamentos SET total_centavos=1 WHERE id=?', legado.id);
  await assert.rejects(obterDetalhe(db, legado.id));
});
