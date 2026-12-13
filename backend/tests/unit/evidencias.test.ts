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
