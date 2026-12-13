import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { migrar } from './migrations';

let conexao: Promise<SQLiteDatabase> | undefined;

async function abrir(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('orcafacil.db');
  try {
    await migrar(db);
    return db;
  } catch (erro) {
    await db.closeAsync();
    throw erro;
  }
}

export function bancoLocal(): Promise<SQLiteDatabase> {
  conexao ??= abrir().catch((erro: unknown) => {
    conexao = undefined;
    throw erro;
  });
  return conexao;
}
