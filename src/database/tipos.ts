export type ValorSql = string | number | null;

export interface ExecutorSql {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string, ...valores: ValorSql[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...valores: ValorSql[]): Promise<T[]>;
  runAsync(sql: string, ...valores: ValorSql[]): Promise<{ changes: number }>;
}

export interface ConexaoSql extends ExecutorSql {
  withExclusiveTransactionAsync(executar: (tx: ExecutorSql) => Promise<void>): Promise<void>;
}

export interface ConexaoLocal extends ConexaoSql {
  closeAsync(): Promise<void>;
}
