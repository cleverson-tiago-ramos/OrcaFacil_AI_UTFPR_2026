import { z } from 'zod';
import { servicoSchema } from '../domain/orcamento/catalogo.ts';
import type { ConexaoSql } from './tipos.ts';
import type { OrcamentoConfirmado } from '../domain/orcamento/finalizar.ts';

const origensSchema = z.array(z.strictObject({ contexto: z.string().nullable(), snapshot: servicoSchema }));

export async function gravarOrcamento(db: ConexaoSql, orcamento: OrcamentoConfirmado): Promise<void> {
  await db.withExclusiveTransactionAsync(async tx => {
    const registro = await tx.runAsync(
      'INSERT INTO orcamentos (id, confirmado_em, total_centavos) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING',
      orcamento.id, orcamento.confirmadoEm, orcamento.totalCentavos,
    );
    if (registro.changes === 0) return;
    for (const item of orcamento.itens) {
      const s = item.snapshot;
      await tx.runAsync(
        `INSERT INTO itens_orcamento (orcamento_id,id,ordem,quantidade,subtotal_centavos,unidade_assumida,contexto,
         servico_id,nome,descricao,unidade,aceita_fracoes,gratuito,preco_centavos,origens)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        orcamento.id, item.id, item.ordem, item.quantidade, item.subtotalCentavos, +item.unidadeAssumida, item.contexto,
        s.id, s.nome, s.descricao, s.codigoUnidade, +s.aceitaFracoes, +s.gratuito, s.precoCentavos, JSON.stringify(origensSchema.parse(item.origens)),
      );
    }
  });
}
