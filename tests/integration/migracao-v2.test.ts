import type { ConexaoSql } from '../../src/database/tipos.ts';
import { migrar } from '../../src/database/migrations.ts';

async function versao(db: ConexaoSql) {
  return (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version;
}

async function conteudo(db: ConexaoSql) {
  return JSON.stringify([
    await db.getAllAsync('SELECT * FROM servicos ORDER BY id'),
    await db.getAllAsync('SELECT id, confirmado_em, total_centavos FROM orcamentos ORDER BY id'),
    await db.getAllAsync('SELECT * FROM itens_orcamento ORDER BY orcamento_id, ordem'),
  ]);
}

// Compartilhado entre a ponte Node e o executor nativo, sempre em banco descartável.
export async function verificarMigracao(db: ConexaoSql, fixture: string) {
  await db.execAsync(fixture);
  if (await versao(db) !== 1) throw new Error('Fixture incompatível.');
  const anterior = await conteudo(db);
  await db.execAsync('PRAGMA user_version=99');
  let recusou = false;
  try { await migrar(db); } catch { recusou = true; }
  if (!recusou || await versao(db) !== 99) throw new Error('Banco futuro não foi protegido.');
  await db.execAsync('PRAGMA user_version=1');

  // A colisão força erro de DDL depois de acrescentar a coluna.
  await db.execAsync('CREATE TABLE idx_orcamentos_confirmacao (id TEXT)');
  recusou = false;
  try { await migrar(db); } catch { recusou = true; }
  const coluna = await db.getFirstAsync("SELECT 1 FROM pragma_table_info('orcamentos') WHERE name='origem'");
  if (!recusou || coluna || await versao(db) !== 1 || await conteudo(db) !== anterior) {
    throw new Error('A falha não restaurou a versão anterior.');
  }
  await db.execAsync('DROP TABLE idx_orcamentos_confirmacao');
  await migrar(db);
  await migrar(db);
  const origens = await db.getAllAsync<{ origem: string }>('SELECT origem FROM orcamentos');
  if (await versao(db) !== 2 || !origens.length || origens.some(o => o.origem !== 'inteligente') ||
      await conteudo(db) !== anterior || await db.getFirstAsync('PRAGMA foreign_key_check')) {
    throw new Error('Migração não preservou os registros anteriores.');
  }
  let bloqueou = false;
  await db.withExclusiveTransactionAsync(async tx => {
    const fk = await tx.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys');
    if (fk?.foreign_keys !== 1) throw new Error('FK inativa no escritor.');
    try {
      await tx.runAsync("UPDATE itens_orcamento SET orcamento_id = 'orfao' WHERE rowid = (SELECT MIN(rowid) FROM itens_orcamento)");
    } catch { bloqueou = true; }
    if (!bloqueou) throw new Error('Item órfão permitido.');
  });
}
