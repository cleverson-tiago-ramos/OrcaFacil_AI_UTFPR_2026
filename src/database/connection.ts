import { openDatabaseAsync } from 'expo-sqlite';
import type { ConexaoLocal } from './tipos';
import { migrar } from './migrations';
import { ativarIntegridade, escritorSerial } from './transacao';

let conexao: Promise<ConexaoLocal> | undefined;

export async function abrirConexao(nome: string): Promise<ConexaoLocal> {
  // A transação exclusiva padrão do SDK abre outra conexão já em BEGIN,
  // momento em que o SQLite não permite mais ativar as chaves estrangeiras.
  const nova = () => openDatabaseAsync(nome, { useNewConnection: true });
  const db = await nova();
  try {
    await ativarIntegridade(db);
    return {
      execAsync: sql => db.execAsync(sql),
      getFirstAsync: (sql, ...args) => db.getFirstAsync(sql, ...args),
      getAllAsync: (sql, ...args) => db.getAllAsync(sql, ...args),
      runAsync: (sql, ...args) => db.runAsync(sql, ...args),
      withExclusiveTransactionAsync: escritorSerial(nova),
      closeAsync: () => db.closeAsync(),
    };
  } catch (erro) {
    await db.closeAsync();
    throw erro;
  }
}

async function abrir() {
  const db = await abrirConexao('orcafacil.db');
  try {
    await migrar(db);
    return db;
  } catch (erro) {
    await db.closeAsync();
    throw erro;
  }
}

export function bancoLocal(): Promise<ConexaoLocal> {
  conexao ??= abrir().catch((erro: unknown) => {
    conexao = undefined;
    throw erro;
  });
  return conexao;
}
