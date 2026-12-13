import test from 'node:test';
import { prepararSqliteHost } from '../helpers/sqlite-host.ts';

import { verificarCatalogo } from '../integration/sqlite-catalogo.test.ts';
import { verificarOrcamento } from '../integration/sqlite-orcamento.test.ts';

test('SQL das migrações e repositórios em SQLite de host', async () => {
  const { db, fechar } = prepararSqliteHost();
  try {
    await verificarCatalogo(db);
    await verificarOrcamento(db);
  } finally { fechar(); }
});
