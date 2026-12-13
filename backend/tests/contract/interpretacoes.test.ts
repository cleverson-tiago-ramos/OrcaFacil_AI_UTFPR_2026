import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';

import { criarAplicacao } from '../../src/api/app.ts';
import { rotaInterpretacoes } from '../../src/api/interpretacoes.ts';
import { criarMock } from '../../src/ia/mock-provider.ts';
import { criarLimites } from '../../src/api/limites.ts';
import { criarInterpretador } from '../../src/services/interpretar-orcamento.ts';
import { falso } from '../fakes/gemini.ts';
import express from 'express';

const fixtures = JSON.parse(readFileSync(new URL('../../../tests/fixtures/interpretacoes-v1.json', import.meta.url), 'utf8'));
const entrada = fixtures.entrada;

test('contrato HTTP aplica validação, limites, erros sanitizados e logs sem conteúdo', async contexto => {
  const eventos: object[] = [];
  const registrar = (evento: object) => { eventos.push(evento); };
  const fake = falso({
    async extrair(t, signal) {
      if (t === 'Resposta inválida') return fixtures.invalida;
      if (t === 'Provedor indisponível') throw new Error('chave-sintetica');
      if (t === 'Testar timeout') return await new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
      return criarMock('completa').extrair(t, signal);
    },
  });
  const interpretar = criarInterpretador(fake.provedor, 'teste', null, [400, 150, 200]);
  const app = express();
  app.use('/v1/orcamentos/interpretacoes', rotaInterpretacoes(async (e, id, signal) => {
    if (e.solicitacao === 'Falha inesperada') throw new Error('chave-sintetica contato@example.test');
    return interpretar(e, id, signal);
  }, criarLimites(30), registrar));
  const servidor = createServer(app).listen(0, '127.0.0.1');
  contexto.after(() => { servidor.close(); });
  await once(servidor, 'listening');
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco !== 'string');
  const url = `http://127.0.0.1:${endereco.port}/v1/orcamentos/interpretacoes`;
  async function post(body: unknown, contentType = 'application/json') {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': contentType }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  }
  const valido = await post(entrada);
  assert.equal(valido.status, 200);
  const resultado = await valido.json();
  assert.equal(resultado.ocorrencias[0].quantidade.valor, '2.5');
  assert.equal(resultado.ocorrencias[0].correspondencia.estado, 'ambigua');
  for (const [corpo, status, codigo] of [
    ['{', 400, 'ENTRADA_INVALIDA'],
    [{ ...entrada, catalogo: [] }, 400, 'ENTRADA_INVALIDA'],
    ['x'.repeat(132000), 413, 'LIMITE_DE_CORPO'],
    [{ ...entrada, solicitacao: 'cliente: Nome privado' }, 422, 'REVISAO_PRIVACIDADE'],
    [{ ...entrada, solicitacao: Array(21).fill('Pintar 1 m²').join('; ') }, 422, 'LIMITE_DE_OCORRENCIAS'],
    [{ ...entrada, solicitacao: 'Falha inesperada' }, 500, 'ERRO_INTERNO'],
    [{ ...entrada, solicitacao: 'Resposta inválida' }, 502, 'RESPOSTA_IA_INVALIDA'],
    [{ ...entrada, solicitacao: 'Provedor indisponível' }, 503, 'IA_INDISPONIVEL'],
    [{ ...entrada, solicitacao: 'Testar timeout' }, 504, 'TEMPO_LIMITE'],
  ] as const) {
    const resposta = await post(corpo);
    assert.equal(resposta.status, status, codigo);
    const envelope = await resposta.json();
    assert.deepEqual(envelope.erro, { codigo });
    assert.doesNotMatch(JSON.stringify(envelope), /chave-sintetica|contato@example|Nome privado/);
  }
  const formato = await post('texto', 'text/plain');
  assert.equal(formato.status, 415);
  assert.equal((await formato.json()).erro.codigo, 'FORMATO_NAO_SUPORTADO');
  assert.doesNotMatch(JSON.stringify(eventos), /chave-sintetica|contato@example|Nome privado|Pintar/);
  assert.ok(eventos.some(e => 'codigo' in e && e.codigo === 'OK'));
});

test('saúde só informa disponibilidade e limite bloqueia nova chamada', async t => {
  const servidor = criarAplicacao({ provedor: criarMock('completa'), versao: 'teste', registrar: () => undefined }).listen(0, '127.0.0.1');
  t.after(() => { servidor.close(); });
  await once(servidor, 'listening');
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco !== 'string');
  const url = `http://127.0.0.1:${endereco.port}`;
  assert.deepEqual(await (await fetch(`${url}/health`)).json(), { status: 'ok' });
  for (let i = 0; i < 7; i++) {
    const r = await fetch(`${url}/v1/orcamentos/interpretacoes`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entrada),
    });
    assert.equal(r.status, i < 6 ? 200 : 429);
    await r.text();
  }
});
