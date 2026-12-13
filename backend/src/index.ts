import { criarAplicacao } from './app.ts';
import { lerCalibracao } from './config/calibracao.ts';
import { lerConfiguracao } from './config/env.ts';
import { criarGemini } from './ia/gemini-provider.ts';

const config = lerConfiguracao(process.env, 'real');
if (!config.chave) throw new Error('Chave Gemini não configurada.');
const provedor = criarGemini(config.chave, config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL);
const calibracao = lerCalibracao(config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL);

criarAplicacao({ provedor, versao: config.GEMINI_EMBEDDING_MODEL, calibracao }).listen(config.PORT, () => {
  console.log(`Backend real em execução na porta ${config.PORT}.`);
});
