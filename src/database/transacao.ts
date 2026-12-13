import type { ConexaoSql, ExecutorSql } from './tipos.ts';

export async function ativarIntegridade(db: ExecutorSql) {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const configuracao = await db.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys');
  if (configuracao?.foreign_keys !== 1) throw new Error('Não foi possível ativar a integridade do banco.');
}

// Serializa pedidos da mesma conexão lógica. A operação seguinte continua mesmo após rollback.
export function escritorSerial(abrir: () => Promise<ExecutorSql & { closeAsync(): Promise<void> }>): ConexaoSql['withExclusiveTransactionAsync'] {
  let fila = Promise.resolve();
  return executar => {
    const operacao = fila.then(async () => {
      const tx = await abrir();
      try {
        await ativarIntegridade(tx);
        await tx.execAsync('BEGIN IMMEDIATE');
        try {
          await executar(tx);
          await tx.execAsync('COMMIT');
        } catch (erro) {
          await tx.execAsync('ROLLBACK');
          throw erro;
        }
      } finally {
        await tx.closeAsync();
      }
    });
    fila = operacao.catch(() => undefined);
    return operacao;
  };
}
