import { globSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

if (process.env.RUN_REAL_TESTS !== '1' || !process.env.GEMINI_API_KEY?.trim()) {
  console.error('Configure RUN_REAL_TESTS=1 e a chave Gemini no ambiente local para iniciar os ensaios reais.');
  process.exit(1);
}

const ensaios = globSync('tests/real/**/*.test.ts').sort();
if (ensaios.length === 0) {
  console.error('Ainda não há ensaios reais implementados.');
  process.exit(1);
}

const resultado = spawnSync(process.execPath, ['--test', ...ensaios], { stdio: 'inherit' });
if (resultado.error) console.error('Falha ao iniciar os ensaios reais.', resultado.error.code);
process.exitCode = resultado.status ?? 1;
