import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('a verificação de tipos do Expo é estrita e separada do backend e dos testes', () => {
  const configuracao = JSON.parse(readFileSync(new URL('../../tsconfig.json', import.meta.url), 'utf8'));

  assert.equal(configuracao.compilerOptions.strict, true);
  assert.ok(configuracao.exclude.includes('backend'));
  assert.ok(configuracao.exclude.includes('tests'));
});
