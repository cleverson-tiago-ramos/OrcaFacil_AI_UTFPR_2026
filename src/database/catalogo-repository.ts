import { booleanoSql } from './orcamento-schema.ts';
import type { ConexaoSql } from './tipos.ts';
import { servicoSchema, type Servico } from '../domain/orcamento/catalogo.ts';

type Linha = Omit<Servico, 'aceitaFracoes' | 'gratuito'> & { aceitaFracoes: number; gratuito: number };
const selecao = 'SELECT id, nome, descricao, unidade AS codigoUnidade, aceita_fracoes AS aceitaFracoes, gratuito, preco_centavos AS precoCentavos FROM servicos';

function ler(linha: Linha): Servico {
  return servicoSchema.parse({ ...linha, aceitaFracoes: booleanoSql.parse(linha.aceitaFracoes), gratuito: booleanoSql.parse(linha.gratuito) });
}

export async function listarServicos(db: ConexaoSql): Promise<Servico[]> {
  return (await db.getAllAsync<Linha>(`${selecao} ORDER BY nome COLLATE NOCASE, id`)).map(ler);
}

export async function buscarServico(db: ConexaoSql, id: string): Promise<Servico | null> {
  const linha = await db.getFirstAsync<Linha>(`${selecao} WHERE id = ?`, id);
  return linha && ler(linha);
}

export async function salvarServico(db: ConexaoSql, dados: Servico): Promise<void> {
  const s = servicoSchema.parse(dados);
  await db.runAsync(
    `INSERT INTO servicos (id, nome, descricao, unidade, aceita_fracoes, gratuito, preco_centavos)
     VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET nome=excluded.nome, descricao=excluded.descricao,
     unidade=excluded.unidade, aceita_fracoes=excluded.aceita_fracoes, gratuito=excluded.gratuito, preco_centavos=excluded.preco_centavos`,
    s.id, s.nome, s.descricao, s.codigoUnidade, +s.aceitaFracoes, +s.gratuito, s.precoCentavos,
  );
}
