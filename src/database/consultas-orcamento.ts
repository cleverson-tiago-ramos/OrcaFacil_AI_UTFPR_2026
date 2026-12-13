import { z } from 'zod';
import { total } from '../domain/orcamento/financeiro.ts';
import { normalizarBusca, periodo, type Filtro } from '../services/orcamentos/filtros.ts';
import { resumoSchema, type Resumo } from './orcamento-schema.ts';
import type { ExecutorSql } from './tipos.ts';

export { obterDetalhe } from './orcamento-repository.ts';

// A v1 admite instantes ISO com e sem a parte de milissegundos.
const instante = "strftime('%Y-%m-%dT%H:%M:%fZ', o.confirmado_em)";

export async function listarHistorico(db: ExecutorSql, filtro: Filtro = {}): Promise<Resumo[]> {
  const busca = normalizarBusca(filtro.texto ?? '');
  const { inicio, fim } = periodo(filtro);
  const condicoes: string[] = [];
  const valores: string[] = [];
  if (inicio) { condicoes.push(`${instante} >= ?`); valores.push(inicio); }
  if (fim) { condicoes.push(`${instante} < ?`); valores.push(fim); }
  if (filtro.origem) { condicoes.push('o.origem = ?'); valores.push(filtro.origem); }

  const linhas = await db.getAllAsync<Resumo & { nome?: string | null }>(
    `SELECT o.id, o.confirmado_em AS confirmadoEm, o.total_centavos AS totalCentavos, o.origem
      ${busca ? ', i.nome' : ''} FROM orcamentos o
      ${busca ? 'LEFT JOIN itens_orcamento i ON i.orcamento_id = o.id' : ''}
      ${condicoes.length ? 'WHERE ' + condicoes.join(' AND ') : ''}
      ORDER BY ${instante} DESC, o.id ASC`, ...valores);
  const unicos = new Map<string, Resumo>();
  for (const { nome, ...registro } of linhas) {
    if (unicos.has(registro.id)) continue;
    if (busca && !normalizarBusca(registro.id).includes(busca) && !normalizarBusca(nome ?? '').includes(busca)) continue;
    unicos.set(registro.id, resumoSchema.parse(registro));
  }
  return Array.from(unicos.values());
}

export async function lerPainel(db: ExecutorSql) {
  const [orcamentos, contagem] = await Promise.all([
    listarHistorico(db), db.getFirstAsync<{ quantidade: number }>('SELECT COUNT(*) AS quantidade FROM servicos'),
  ]);
  const quantidadeServicos = z.number().int().nonnegative().parse(contagem?.quantidade);
  let valorOrcado: number | null;
  try { valorOrcado = total(orcamentos.map(r => r.totalCentavos)); }
  catch { valorOrcado = null; }
  return { quantidadeOrcamentos: orcamentos.length, quantidadeServicos, valorOrcado, recentes: orcamentos.slice(0, 5) };
}

export type Painel = Awaited<ReturnType<typeof lerPainel>>;
