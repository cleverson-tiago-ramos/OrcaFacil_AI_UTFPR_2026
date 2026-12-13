import type { ConexaoSql } from '../../src/database/tipos.ts';
import { servicoTeste } from './sqlite-catalogo.test.ts';
import { interpretar } from '../../src/services/interpretacoes-client.ts';
import { migrar } from '../../src/database/migrations.ts';
import { listarServicos, salvarServico } from '../../src/database/catalogo-repository.ts';
import { associarOcorrencias } from '../../src/domain/orcamento/associar-ocorrencias.ts';
import { associar } from '../../src/domain/orcamento/revisao.ts';
import { capturarServico } from '../../src/domain/orcamento/service-snapshot.ts';
import { prepararConfirmacao } from '../../src/domain/orcamento/finalizar.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';

function exigir(condicao: unknown, mensagem: string): asserts condicao {
  if (!condicao) throw new Error(mensagem);
}

function deveRejeitar(operacao: () => unknown) {
  try { operacao(); } catch { return; }
  throw new Error('A confirmação deveria ser bloqueada.');
}

export async function verificarFluxoMock(db: ConexaoSql, url: string) {
  await migrar(db);
  const servico = { ...servicoTeste, precoCentavos: 4000 };
  await salvarServico(db, servico);
  const catalogo = await listarServicos(db);
  const texto = 'Pintar 2,5 m² na cozinha';
  const resultado = await interpretar(texto, catalogo, url, new AbortController().signal);
  const itens = associarOcorrencias(resultado.ocorrencias, resultado.referencias, catalogo);
  exigir(itens.length === 1, 'Ocorrência ausente.');
  exigir(itens[0].snapshot === null, 'A associação deveria exigir escolha manual.');
  deveRejeitar(() => prepararConfirmacao('confirmação', itens, true));
  const corrigidos = [associar(itens[0], capturarServico(servico))];
  deveRejeitar(() => prepararConfirmacao('confirmação', corrigidos, false));
  const confirmado = prepararConfirmacao('confirmação', corrigidos, true);
  exigir(confirmado.totalCentavos === 10000, 'Total divergente.');
  await gravarOrcamento(db, { ...confirmado, origem: 'inteligente' });
  await gravarOrcamento(db, { ...confirmado, origem: 'inteligente' });
  const salvo = await db.getFirstAsync<{ valor: number; total: number }>(
    'SELECT total_centavos AS valor, count(*) AS total FROM orcamentos WHERE id = ?', confirmado.id,
  );
  exigir(salvo?.valor === 10000 && salvo.total === 1, 'Gravação ou idempotência incorreta.');
}
