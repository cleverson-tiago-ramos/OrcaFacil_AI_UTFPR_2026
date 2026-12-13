import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestContext } from 'node:test';
import { prepararSqliteHost } from './sqlite-host.ts';

export const legadoV1 = readFileSync(new URL('../fixtures/orcamentos-v1.sql', import.meta.url), 'utf8');

export function bancoTemporario(t: TestContext) {
  const pasta = mkdtempSync(join(tmpdir(), 'gestao-'));
  const arquivo = join(pasta, 'gestao.db');
  let atual = prepararSqliteHost(arquivo);
  t.after(() => {
    atual.fechar();
    rmSync(pasta, { recursive: true });
  });
  return {
    get db() { return atual.db; },
    reabrir() {
      atual.fechar();
      atual = prepararSqliteHost(arquivo);
      return atual.db;
    },
  };
}
