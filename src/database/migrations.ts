import type { ConexaoSql, ExecutorSql } from './tipos.ts';
import { ativarIntegridade } from './transacao.ts';

export const criarV1 = `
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
    `;

async function validarEstrutura(tx: ExecutorSql, versao: number) {
  // Preparar a projeção valida as colunas sem materializar dados históricos.
  await tx.getFirstAsync(`
    SELECT s.id, s.nome, s.descricao, s.unidade, s.aceita_fracoes, s.gratuito, s.preco_centavos,
           o.id, o.confirmado_em, o.total_centavos, ${versao === 2 ? 'o.origem,' : ''}
           i.id, i.orcamento_id, i.ordem, i.quantidade, i.subtotal_centavos, i.unidade_assumida,
           i.contexto, i.servico_id, i.nome, i.descricao, i.unidade, i.aceita_fracoes, i.gratuito,
           i.preco_centavos, i.origens
    FROM servicos s, orcamentos o, itens_orcamento i LIMIT 0`);
  const chave = await tx.getFirstAsync<{ table: string; from: string; to: string }>(
    'PRAGMA foreign_key_list(itens_orcamento)',
  );
  if (chave?.table !== 'orcamentos' || chave.from !== 'orcamento_id' || chave.to !== 'id') {
    throw new Error('Estrutura de orçamento incompatível.');
  }
}

async function contar(tx: ExecutorSql) {
  return tx.getFirstAsync<{ servicos: number; orcamentos: number; itens: number }>(
    `SELECT (SELECT count(*) FROM servicos) servicos,
            (SELECT count(*) FROM orcamentos) orcamentos,
            (SELECT count(*) FROM itens_orcamento) itens`,
  );
}

export async function migrar(db: ConexaoSql): Promise<void> {
  await ativarIntegridade(db);
  await db.withExclusiveTransactionAsync(async tx => {
    const versao = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if (!versao || ![0, 1, 2].includes(versao.user_version)) throw new Error('Versão do banco incompatível.');
    if (versao.user_version === 0) await tx.execAsync(criarV1);
    else await validarEstrutura(tx, versao.user_version);
    if (versao.user_version === 2) return;

    const antes = await contar(tx);
    await tx.execAsync(`
      ALTER TABLE orcamentos ADD COLUMN origem TEXT NOT NULL DEFAULT 'inteligente'
        CHECK (origem IN ('manual', 'inteligente'));
      CREATE INDEX idx_orcamentos_confirmacao ON orcamentos(confirmado_em DESC, id ASC);
    `);
    const depois = await contar(tx);
    if (!antes || !depois || antes.servicos !== depois.servicos || antes.orcamentos !== depois.orcamentos ||
        antes.itens !== depois.itens ||
        await tx.getFirstAsync("SELECT 1 FROM orcamentos WHERE origem IS NOT 'inteligente' LIMIT 1") ||
        await tx.getFirstAsync('PRAGMA foreign_key_check')) {
      throw new Error('Falha na verificação da migração.');
    }
    await tx.execAsync('PRAGMA user_version = 2');
  });
}
