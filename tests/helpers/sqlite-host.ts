import { DatabaseSync } from 'node:sqlite';
import type { ConexaoSql, ExecutorSql, ValorSql } from '../../src/database/tipos.ts';
import { escritorSerial } from '../../src/database/transacao.ts';

function executor(sqlite: DatabaseSync): ExecutorSql {
  return {
    async execAsync(sql) { sqlite.exec(sql); },
    async getFirstAsync<T>(sql: string, ...args: ValorSql[]) { return (sqlite.prepare(sql).get(...args) ?? null) as T | null; },
    async getAllAsync<T>(sql: string, ...args: ValorSql[]) { return sqlite.prepare(sql).all(...args) as T[]; },
    async runAsync(sql, ...args) { return { changes: Number(sqlite.prepare(sql).run(...args).changes) }; },
  };
}

export function prepararSqliteHost(caminho = ':memory:') {
  const sqlite = new DatabaseSync(caminho);
  const ponte: ConexaoSql = {
    ...executor(sqlite),
    withExclusiveTransactionAsync: escritorSerial(async () => {
      const escritor = caminho === ':memory:' ? sqlite : new DatabaseSync(caminho);
      return {
        ...executor(escritor),
        async closeAsync() { if (escritor !== sqlite) escritor.close(); },
      };
    }),
  };
  return { db: ponte, fechar: () => sqlite.close() };
}
