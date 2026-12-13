import type { ConexaoSql } from './tipos.ts';

export async function migrar(db: ConexaoSql): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.withExclusiveTransactionAsync(async tx => {
    await tx.execAsync('PRAGMA foreign_keys = ON;');
    const versao = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if (!versao || versao.user_version > 1) throw new Error('Versão do banco incompatível.');
    if (versao.user_version === 1) return;
    await tx.execAsync(`
      CREATE TABLE servicos (
        id TEXT PRIMARY KEY NOT NULL, nome TEXT NOT NULL, descricao TEXT NOT NULL, unidade TEXT NOT NULL,
        aceita_fracoes INTEGER NOT NULL CHECK (aceita_fracoes IN (0, 1)),
        gratuito INTEGER NOT NULL CHECK (gratuito IN (0, 1)),
        preco_centavos INTEGER NOT NULL CHECK (preco_centavos BETWEEN 0 AND 9007199254740991),
        CHECK ((preco_centavos = 0) = gratuito)
      );
      CREATE TABLE orcamentos (
        id TEXT PRIMARY KEY NOT NULL, confirmado_em TEXT NOT NULL,
        total_centavos INTEGER NOT NULL CHECK (total_centavos BETWEEN 0 AND 9007199254740991)
      );
      CREATE TABLE itens_orcamento (
        orcamento_id TEXT NOT NULL REFERENCES orcamentos(id), id TEXT NOT NULL, ordem INTEGER NOT NULL,
        quantidade TEXT NOT NULL, subtotal_centavos INTEGER NOT NULL CHECK (subtotal_centavos BETWEEN 0 AND 9007199254740991),
        unidade_assumida INTEGER NOT NULL CHECK (unidade_assumida IN (0, 1)), contexto TEXT,
        servico_id TEXT NOT NULL, nome TEXT NOT NULL, descricao TEXT NOT NULL, unidade TEXT NOT NULL,
        aceita_fracoes INTEGER NOT NULL, gratuito INTEGER NOT NULL, preco_centavos INTEGER NOT NULL,
        origens TEXT NOT NULL, PRIMARY KEY (orcamento_id, id), UNIQUE (orcamento_id, ordem)
      );
      PRAGMA user_version = 1;
    `);
  });
}
