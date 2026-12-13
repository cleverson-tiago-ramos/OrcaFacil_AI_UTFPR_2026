import assert from 'node:assert/strict';
import test from 'node:test';
import { bancoTemporario, legadoV1 } from '../helpers/gestao-db.ts';
import type { Detalhe } from '../../src/database/orcamento-schema.ts';
import { migrar } from '../../src/database/migrations.ts';
import { lerPainel, listarHistorico, obterDetalhe } from '../../src/database/consultas-orcamento.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';
import { iniciarItemManual } from '../../src/domain/orcamento/item-manual.ts';
import { criarConfirmacao } from '../../src/domain/orcamento/confirmacao.ts';
import { montarHtml } from '../../src/services/pdf/documento.ts';
import { cadastrarServicosAceite } from '../integration/aceite-tres-servicos.ts';
import { listarServicos } from '../../src/database/catalogo-repository.ts';

test('CS-003: legado e manual atravessam reabertura, exclusão do catálogo e reemissão sem divergência', async t => {
  const banco = bancoTemporario(t);
  const { db } = banco;
  await db.execAsync(legadoV1);
  await db.execAsync("DELETE FROM itens_orcamento WHERE orcamento_id='repetido'; DELETE FROM orcamentos WHERE id='repetido';");
  await migrar(db);
  const legado = await obterDetalhe(db, 'legado');
  assert.equal(legado?.origem, 'inteligente');
  await cadastrarServicosAceite(db);
  const servicos = await listarServicos(db);
  const itens = ['pintura', 'tomada', 'piso'].map((id, i) => ({
    ...iniciarItemManual(String(i), servicos.find(s => s.id === id)!),
    quantidade: ['2,5', '3', '10'][i],
  }));
  const dialogo = criarConfirmacao('manual').abrir(itens);
  assert.ok(dialogo);
  const manual = await dialogo.aceitar(async () => 'confirmado', r => gravarOrcamento(db, r));
  assert.equal(manual?.totalCentavos, 84750);
  await db.runAsync('UPDATE servicos SET preco_centavos = 99999');
  await db.runAsync('DELETE FROM servicos');
  assert.ok(legado && manual);
  const confirmados: Detalhe[] = [legado, manual];
  for (const dia of [15, 16]) {
    const leitura = banco.reabrir();
    await migrar(leitura);
    for (const original of confirmados) {
      const salvo = await obterDetalhe(leitura, original.id);
      assert.ok(salvo);
      assert.deepEqual(salvo, original);
      const { html } = montarHtml(salvo, new Date(2026, 11, dia, 12));
      assert.ok(html.includes('Emissão · ' + dia + '/12/2026'));
      for (const valor of ['62,50', '135,00', '650,00', '847,50']) assert.ok(html.includes('R$ ' + valor));
      assert.doesNotMatch(html, /999,99|Cozinha|Parede interna|Teto/);
      const consulta = await listarHistorico(leitura, { texto: 'INSTALACAO', origem: original.origem });
      assert.deepEqual(consulta.map(r => r.id), [original.id]);
    }
    const painel = await lerPainel(leitura);
    assert.equal(painel.quantidadeOrcamentos, 2);
    assert.equal(painel.quantidadeServicos, 0);
    assert.equal(painel.valorOrcado, 169500);
  }
});
