import type { ConexaoSql, ExecutorSql } from './tipos.ts';
import { booleanoSql, detalheSchema, type Detalhe } from './orcamento-schema.ts';

type Linha = {
  id: string; ordem: number; quantidade: string; subtotal_centavos: number;
  unidade_assumida: number; contexto: string | null; origens: string;
  servico_id: string; nome: string; descricao: string; unidade: string;
  aceita_fracoes: number; gratuito: number; preco_centavos: number;
};

export async function obterDetalhe(db: ExecutorSql, id: string): Promise<Detalhe | null> {
  const cabecalho = await db.getFirstAsync(
    'SELECT id, origem, confirmado_em AS confirmadoEm, total_centavos AS totalCentavos FROM orcamentos WHERE id=?', id,
  );
  if (!cabecalho) return null;
  const linhas = await db.getAllAsync<Linha>('SELECT * FROM itens_orcamento WHERE orcamento_id=? ORDER BY ordem', id);
  return detalheSchema.parse({
    ...cabecalho,
    itens: linhas.map(i => ({
      id: i.id, ordem: i.ordem, quantidade: i.quantidade, subtotalCentavos: i.subtotal_centavos,
      unidadeAssumida: booleanoSql.parse(i.unidade_assumida), contexto: i.contexto, origens: JSON.parse(i.origens),
      snapshot: {
        id: i.servico_id, nome: i.nome, descricao: i.descricao, codigoUnidade: i.unidade,
        aceitaFracoes: booleanoSql.parse(i.aceita_fracoes), gratuito: booleanoSql.parse(i.gratuito),
        precoCentavos: i.preco_centavos,
      },
    })),
  });
}

export async function gravarOrcamento(db: ConexaoSql, dados: Detalhe): Promise<void> {
  const orcamento = detalheSchema.parse(dados);
  await db.withExclusiveTransactionAsync(async tx => {
    const registro = await tx.runAsync(
      'INSERT INTO orcamentos (id, confirmado_em, total_centavos, origem) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING',
      orcamento.id, orcamento.confirmadoEm, orcamento.totalCentavos, orcamento.origem,
    );
    if (registro.changes === 0) {
      const existente = await obterDetalhe(tx, orcamento.id);
      // Ambos passam pelo mesmo schema, que ordena os campos e valida todos os snapshots.
      if (JSON.stringify(existente) !== JSON.stringify(orcamento)) throw new Error('Conflito de identificação do orçamento.');
      return;
    }
    for (const item of orcamento.itens) {
      const s = item.snapshot;
      await tx.runAsync(
        `INSERT INTO itens_orcamento (orcamento_id,id,ordem,quantidade,subtotal_centavos,unidade_assumida,contexto,
         servico_id,nome,descricao,unidade,aceita_fracoes,gratuito,preco_centavos,origens)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        orcamento.id, item.id, item.ordem, item.quantidade, item.subtotalCentavos, +item.unidadeAssumida, item.contexto,
        s.id, s.nome, s.descricao, s.codigoUnidade, +s.aceitaFracoes, +s.gratuito, s.precoCentavos, JSON.stringify(item.origens),
      );
    }
  });
}
