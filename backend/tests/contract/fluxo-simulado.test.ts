import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { criarAplicacao } from '../../src/api/app.ts';
import { criarMock } from '../../src/ia/mock-provider.ts';
import { prepararSqliteHost } from '../../../tests/helpers/sqlite-host.ts';
import { cadastrarServicosAceite, verificarAceiteTresServicos, verificarPersistenciaAceite } from '../../../tests/integration/aceite-tres-servicos.ts';
import { verificarFluxoMock } from '../../../tests/integration/confirmacao.test.ts';

test('mock REST → cliente mobile → revisão humana → orçamento único em SQLite host', async contexto => {
  const servidor = criarAplicacao({ provedor: criarMock('completa'), versao: 'mock', registrar: () => undefined }).listen(0, '127.0.0.1');
  contexto.after(() => { servidor.close(); });
  await once(servidor, 'listening');
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco !== 'string');
  const { db, fechar } = prepararSqliteHost();
  contexto.after(fechar);
  await verificarFluxoMock(db, `http://127.0.0.1:${endereco.port}`);
});

test('pedido com três serviços e unidades por extenso persiste R$ 847,50', async contexto => {
  const servidor = criarAplicacao({ provedor: criarMock('completa'), versao: 'aceite', registrar: () => undefined }).listen(0, '127.0.0.1');
  contexto.after(() => { servidor.close(); });
  await once(servidor, 'listening');
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco !== 'string');
  const pasta = mkdtempSync(join(tmpdir(), 'orca-aceite-'));
  contexto.after(() => rmSync(pasta, { recursive: true }));
  const caminho = join(pasta, 'aceite.db');
  const { db, fechar } = prepararSqliteHost(caminho);
  try {
    await cadastrarServicosAceite(db);
    await verificarAceiteTresServicos(db, `http://127.0.0.1:${endereco.port}`);
  } finally { fechar(); }
  const leitura = prepararSqliteHost(caminho);
  try { await verificarPersistenciaAceite(leitura.db); }
  finally { leitura.fechar(); }
});
