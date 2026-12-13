import type { ConexaoSql } from '../../src/database/tipos.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';
import { servicoTeste } from './sqlite-catalogo.test.ts';
import { capturarServico } from '../../src/domain/orcamento/service-snapshot.ts';

export async function verificarOrcamento(db: ConexaoSql) {
  const item = { id: 'i1', ordem: 0, quantidade: '0.5', subtotalCentavos: 501, unidadeAssumida: true,
    contexto: 'Cozinha', snapshot: capturarServico(servicoTeste), origens: [] };
  const pedido = { origem: 'inteligente' as const, id: 'o1', confirmadoEm: '2026-12-12T12:00:00Z', totalCentavos: 501, itens: [item] };
  await gravarOrcamento(db, pedido);
  await gravarOrcamento(db, pedido);
  await db.runAsync('DELETE FROM servicos WHERE id = ?', servicoTeste.id);
  const salvo = await db.getFirstAsync<{ n: number; preco: number }>(
    'SELECT COUNT(*) AS n, max(preco_centavos) AS preco FROM itens_orcamento WHERE orcamento_id = ?', pedido.id);
  if (salvo?.n !== 1 || salvo.preco !== 1001) throw new Error('Snapshot ou idempotência incorretos.');
  let falhou = false;
  try { await gravarOrcamento(db, { ...pedido, id: 'rollback', itens: [item, item] }); } catch { falhou = true; }
  if (!falhou || await db.getFirstAsync('SELECT id FROM orcamentos WHERE id = ?', 'rollback')) throw new Error('Rollback incorreto.');
}
