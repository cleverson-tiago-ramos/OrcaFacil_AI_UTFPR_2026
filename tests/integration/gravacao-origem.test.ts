import type { ConexaoSql } from '../../src/database/tipos.ts';
import { migrar } from '../../src/database/migrations.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';
import { servicoTeste } from './sqlite-catalogo.test.ts';

async function exigirRejeicao(tentar: () => Promise<void>) {
  try { await tentar(); } catch { return; }
  throw new Error('A gravação inválida deveria ter sido rejeitada.');
}

export async function verificarGravacaoOrigem(db: ConexaoSql) {
  await migrar(db);
  const item = { id: 'a', ordem: 0, quantidade: '0.5', subtotalCentavos: 501, snapshot: servicoTeste,
    contexto: null, unidadeAssumida: false, origens: [] };
  const semOrigem = { id: 'origem-manual', confirmadoEm: '2026-12-13T12:00:00Z', totalCentavos: 1002,
    itens: [item, { ...item, id: 'b', ordem: 1 }] };
  const pedido = { ...semOrigem, origem: 'manual' as const };
  await exigirRejeicao(() => gravarOrcamento(db, semOrigem as typeof pedido));
  await exigirRejeicao(() => gravarOrcamento(db, { ...pedido, totalCentavos: 999 }));
  await db.execAsync(`CREATE TRIGGER negar_segundo BEFORE INSERT ON itens_orcamento WHEN NEW.ordem=1
    BEGIN SELECT RAISE(ABORT,'falha no segundo item'); END;`);
  await exigirRejeicao(() => gravarOrcamento(db, pedido));
  await db.execAsync('DROP TRIGGER negar_segundo');
  if (await db.getFirstAsync('SELECT 1 FROM orcamentos WHERE id=?', pedido.id) ||
      await db.getFirstAsync('SELECT 1 FROM itens_orcamento WHERE orcamento_id=?', pedido.id)) {
    throw new Error('A falha deixou uma confirmação parcial.');
  }
  await gravarOrcamento(db, pedido);
  await gravarOrcamento(db, pedido);
  await exigirRejeicao(() => gravarOrcamento(db, { ...pedido, origem: 'inteligente' }));
  await exigirRejeicao(() => gravarOrcamento(db, { ...pedido, itens: pedido.itens.map(i => ({ ...i, contexto: 'outro' })) }));
  await gravarOrcamento(db, { ...pedido, id: 'outro-manual' });
  await migrar(db);
  const registros = await db.getAllAsync("SELECT id FROM orcamentos WHERE origem='manual' AND id IN ('origem-manual','outro-manual')");
  if (registros.length !== 2) throw new Error('Origem manual ou identidade perdida.');
}
