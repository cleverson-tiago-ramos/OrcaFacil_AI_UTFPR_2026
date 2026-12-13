import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { evidenciasValidas } from '../../src/validation/evidencias.ts';
import { respostaSchema } from '../../src/validation/interpretacoes.ts';
import { criarMock } from '../../src/ia/mock-provider.ts';
import { extracaoSchema } from '../../src/ia/structured-output.ts';

const dados = JSON.parse(readFileSync(new URL('../../../tests/fixtures/interpretacoes-v1.json', import.meta.url), 'utf8'));

test('A/B passam e C falha quando literal, faixa ou preços não sustentam a quantidade', async () => {
  const { ocorrencias } = respostaSchema.parse(dados.resposta);
  assert.ok(evidenciasValidas(dados.entrada.solicitacao, ocorrencias));
  assert.equal(evidenciasValidas(dados.entrada.solicitacao, respostaSchema.parse(dados.invalida).ocorrencias), false);
  const repetido = structuredClone(ocorrencias);
  repetido[1].evidencia.servico = repetido[0].evidencia.servico;
  assert.equal(evidenciasValidas(dados.entrada.solicitacao, repetido), false);
  const semAtribuicao = 'Pintar a R$ 10';
  const itens = extracaoSchema.parse(await criarMock('completa').extrair(semAtribuicao, new AbortController().signal));
  assert.equal(evidenciasValidas(semAtribuicao, itens.ocorrencias), false);
});

test('decimal pt-BR do provedor se torna canônico sem dispensar a conferência do literal', () => {
  const { id: _id, correspondencia: _correspondencia, ...ocorrencia } = dados.resposta.ocorrencias[0];
  const bruto = { ocorrencias: [{ ...ocorrencia, quantidade: { estado: 'explicita', valor: '2,5' } }] };
  const extraido = extracaoSchema.parse(bruto);
  assert.equal(extraido.ocorrencias[0].quantidade.valor, '2.5');
  assert.ok(evidenciasValidas(dados.entrada.solicitacao, extraido.ocorrencias));
});

test('decimais equivalentes preservam m² literal e não autorizam conversão nem valor inventado', () => {
  const { id: _id, correspondencia: _c, ...item } = dados.resposta.ocorrencias[0];
  const extrair = (valor: unknown) => extracaoSchema.safeParse({
    ocorrencias: [{ ...item, quantidade: { estado: 'explicita', valor } }],
  });
  for (const decimal of ['2.50', '2,50', '002.500']) {
    const resultado = extrair(decimal);
    assert.ok(resultado.success);
    const [o] = resultado.data.ocorrencias;
    assert.equal(o.quantidade.valor, '2.5');
    assert.ok(evidenciasValidas(dados.entrada.solicitacao, [o]));
    assert.equal(evidenciasValidas(dados.entrada.solicitacao, [{ ...o, unidadeSolicitada: 'm2' }]), false);
  }
  for (const valor of [2.5, '0,00', '1.234,50', '2e1', '-2.5']) assert.equal(extrair(valor).success, false);
  const parcial = { ...item, quantidade: { estado: 'explicita', valor: '2' },
    evidencia: { ...item.evidencia, quantidade: [7, 8] } };
  assert.equal(evidenciasValidas(dados.entrada.solicitacao, extracaoSchema.parse({ ocorrencias: [parcial] }).ocorrencias), false);
});
