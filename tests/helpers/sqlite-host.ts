import { DatabaseSync } from 'node:sqlite';
import type { ConexaoSql, ExecutorSql, ValorSql } from '../../src/database/tipos.ts';

export function prepararSqliteHost(caminho = ':memory:') {
  const sqlite = new DatabaseSync(caminho);
  const ponte: ConexaoSql = {
    async execAsync(sql: string) { sqlite.exec(sql); },
    async getFirstAsync<T>(sql: string, ...args: ValorSql[]) { return (sqlite.prepare(sql).get(...args) ?? null) as T | null; },
    async getAllAsync<T>(sql: string, ...args: ValorSql[]) { return sqlite.prepare(sql).all(...args) as T[]; },
    async runAsync(sql: string, ...args: ValorSql[]) { return { changes: Number(sqlite.prepare(sql).run(...args).changes) }; },
    async withExclusiveTransactionAsync(fn: (tx: ExecutorSql) => Promise<void>) {
      sqlite.exec('BEGIN IMMEDIATE');
      try { await fn(ponte); sqlite.exec('COMMIT'); }
      catch (erro) { sqlite.exec('ROLLBACK'); throw erro; }
    },
  };
  return { db: ponte, fechar: () => sqlite.close() };
}
