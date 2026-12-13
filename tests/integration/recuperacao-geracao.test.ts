import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { interpretar } from '../../src/services/interpretacoes-client.ts';
import { servicoTeste } from './sqlite-catalogo.test.ts';

const fixtures = JSON.parse(readFileSync(new URL('../fixtures/interpretacoes-v1.json', import.meta.url), 'utf8'));
const sinal = new AbortController().signal;

test('falha preserva o texto e não exibe mensagem sensível; nova tentativa é explícita', async () => {
  const texto = fixtures.entrada.solicitacao + '   ';
  let chamadas = 0;
  await assert.rejects(() => interpretar(texto, [servicoTeste], 'http://local', sinal, async (_url, inicio) => {
    chamadas++;
    assert.equal(JSON.parse(String(inicio?.body)).solicitacao, texto);
    return Response.json({ requisicaoId: 'r1', erro: { codigo: 'ERRO_INTERNO', detalhe: 'chave-sintetica' } }, { status: 500 });
  }), erro => erro instanceof Error && !erro.message.includes('chave-sintetica'));
  assert.equal(chamadas, 1);
  await assert.rejects(() => interpretar(texto, [servicoTeste], 'http://local', sinal, async () => { throw new Error('offline'); }), /conectar/);
  await assert.rejects(() => interpretar(texto, [servicoTeste], 'http://local', AbortSignal.abort(), async () => { throw new Error('aborted'); }), /demorou/);
});
