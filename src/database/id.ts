import type { ExecutorSql } from './tipos.ts';

export async function gerarId(db: ExecutorSql): Promise<string> {
  const registro = await db.getFirstAsync<{ id: string }>('SELECT lower(hex(randomblob(16))) AS id');
  if (!registro) throw new Error('Não foi possível criar um identificador.');
  return registro.id;
}
