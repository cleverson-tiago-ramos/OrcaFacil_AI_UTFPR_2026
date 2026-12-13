import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { criarConfirmacao } from '../../src/domain/orcamento/confirmacao.ts';
import { iniciarItemManual } from '../../src/domain/orcamento/item-manual.ts';
import { gravarOrcamento, obterDetalhe } from '../../src/database/orcamento-repository.ts';
import { listarServicos } from '../../src/database/catalogo-repository.ts';
import { prepararSqliteHost } from '../helpers/sqlite-host.ts';
import { servicoTeste } from '../integration/sqlite-catalogo.test.ts';
import { cadastrarServicosAceite } from '../integration/aceite-tres-servicos.ts';

test('cancelar e toques repetidos não criam gravações concorrentes', async () => {
  const fluxo = criarConfirmacao('manual');
  const itens = [iniciarItemManual('1', servicoTeste)];
  let chamadas = 0;
  const id = async () => String(++chamadas);
  const gravar = async () => {};
  assert.equal(fluxo.abrir([]), null);
  const primeira = fluxo.abrir(itens)!;
  assert.equal(fluxo.abrir(itens), null);
  primeira.cancelar();
  assert.equal(await primeira.aceitar(id, gravar), null);
  assert.equal(chamadas, 0);
  const segunda = fluxo.abrir(itens)!;
  const pendente = segunda.aceitar(id, gravar);
  assert.equal(await segunda.aceitar(id, gravar), null);
  assert.equal(fluxo.abrir(itens), null);
  assert.equal((await pendente)?.id, '1');
  assert.equal(fluxo.abrir(itens), null);
  assert.equal(chamadas, 1);
});

test('falha conserva identidade da tentativa até edição, inclusive em proposta inteligente', async () => {
  const fluxo = criarConfirmacao('inteligente');
  const linha = iniciarItemManual('1', servicoTeste);
  let chamadas = 0;
  const id = async () => String(++chamadas);
  const gravacoes: unknown[] = [];
  const falhar = async (registro: unknown) => { gravacoes.push(registro); throw new Error('erro sintético'); };
  for (let i = 0; i < 2; i++) await assert.rejects(fluxo.abrir([linha])!.aceitar(id, falhar), /sintético/);
  assert.deepEqual(gravacoes[0], gravacoes[1]);
  assert.equal(chamadas, 1);
  fluxo.reiniciar();
  const salvo = await fluxo.abrir([{ ...linha, quantidade: '2' }])!.aceitar(id, async () => {});
  assert.equal(salvo?.origem, 'inteligente');
  assert.equal(salvo?.id, '2');
  assert.equal(salvo?.totalCentavos, 2002);
});

test('manual offline persiste R$ 847,50 com três snapshots após reabertura', async t => {
  const pasta = mkdtempSync(join(tmpdir(), 'manual-'));
  t.after(() => rmSync(pasta, { recursive: true }));
  const caminho = join(pasta, 'manual.db');
  const { db, fechar } = prepararSqliteHost(caminho);
  try {
    await cadastrarServicosAceite(db);
    const catalogo = await listarServicos(db);
    const linhas = ['pintura', 'tomada', 'piso'].map((id, i) => ({
      ...iniciarItemManual(String(i), catalogo.find(s => s.id === id)!),
      quantidade: ['2,5', '3', '10'][i],
    }));
    const dialogo = criarConfirmacao('manual').abrir(linhas)!;
    assert.equal(dialogo.totalCentavos, 84750);
    await dialogo.aceitar(async () => 'manual', registro => gravarOrcamento(db, registro));
    await db.runAsync('DELETE FROM servicos');
  } finally { fechar(); }
  const leitura = prepararSqliteHost(caminho);
  try {
    const salvo = await obterDetalhe(leitura.db, 'manual');
    assert.equal(salvo?.origem, 'manual');
    assert.equal(salvo?.totalCentavos, 84750);
    assert.deepEqual(salvo?.itens.map(i => [i.snapshot.id, i.quantidade, i.snapshot.codigoUnidade,
      i.snapshot.precoCentavos, i.subtotalCentavos]), [
      ['pintura', '2.5', 'm²', 2500, 6250], ['tomada', '3', 'un', 4500, 13500], ['piso', '10', 'm²', 6500, 65000],
    ]);
    assert.equal((await leitura.db.getAllAsync('SELECT id FROM orcamentos')).length, 1);
  } finally { leitura.fechar(); }
});
