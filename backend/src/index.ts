import { criarAplicacao } from './app.ts';

const porta = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
  throw new Error('PORT deve ser um inteiro entre 1 e 65535.');
}

criarAplicacao().listen(porta, () => {
  console.log(`Backend local em execução na porta ${porta}.`);
});
