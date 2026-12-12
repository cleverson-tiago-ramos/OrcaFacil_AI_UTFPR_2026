import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';

import { criarAplicacao } from '../../src/app.ts';

test('a estrutura HTTP inicia sem credenciais de IA e aceita conexões locais', async (contexto) => {
  const servidor = criarAplicacao().listen(0, '127.0.0.1');
  contexto.after(() => new Promise<void>((resolve, reject) => {
    servidor.close((erro) => erro ? reject(erro) : resolve());
  }));

  await once(servidor, 'listening');
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco !== 'string');

  const resposta = await fetch(`http://127.0.0.1:${endereco.port}/`);
  assert.equal(resposta.status, 404);
  assert.equal(resposta.headers.has('x-powered-by'), false);
  await resposta.text();
});
