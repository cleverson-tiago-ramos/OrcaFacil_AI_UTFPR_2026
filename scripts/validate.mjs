import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const etapas = [
  ['run', 'lint'],
  ['run', 'typecheck'],
  ['test'],
  ['--prefix', 'backend', 'run', 'lint'],
  ['--prefix', 'backend', 'run', 'typecheck'],
  ['--prefix', 'backend', 'test'],
];

for (const argumentos of etapas) {
  const resultado = spawnSync(npm, argumentos, { cwd: raiz, stdio: 'inherit' });
  if (resultado.error) console.error(resultado.error.message);
  if (resultado.status !== 0) process.exit(resultado.status ?? 1);
}

const diff = spawnSync('git', ['diff', '--check', 'HEAD'], { cwd: raiz, stdio: 'inherit' });
if (diff.error) console.error(diff.error.message);
process.exitCode = diff.status ?? 1;
