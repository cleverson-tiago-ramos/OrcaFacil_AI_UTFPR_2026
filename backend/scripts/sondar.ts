import { GoogleGenAI } from '@google/genai';
import { lerConfiguracao } from '../src/config/env.ts';
import { criarGemini } from '../src/ia/gemini-provider.ts';
import { consulta } from '../src/ia/embeddings.ts';
import { extracaoSchema } from '../src/ia/structured-output.ts';

if (process.env.RUN_REAL_TESTS !== '1') {
  console.error('Habilite explicitamente os ensaios reais com RUN_REAL_TESTS=1.');
  process.exit(1);
}

const config = lerConfiguracao(process.env, 'real');
const sdk = new GoogleGenAI({ apiKey: config.chave });
const provedor = criarGemini(config.chave!, config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL, sdk);

async function verificar(recurso: string, acao: () => Promise<boolean>) {
  try {
    const ok = await acao();
    console.log(JSON.stringify({ recurso, ok }));
    if (!ok) process.exitCode = 1;
  } catch (erro) {
    const http = typeof erro === 'object' && erro && 'status' in erro && typeof erro.status === 'number'
      ? erro.status : null;
    const quota = erro instanceof Error && /quota|rate.limit|resource.exhausted/i.test(erro.message);
    const indicadores = erro instanceof Error ? [
      ['schema', /response.?json.?schema|additional.?properties|any.?of|schema/i],
      ['raciocinio', /thinking.?level|thinking.?config/i],
      ['continuacao', /automatic.?continuation/i],
      ['campo-desconhecido', /unknown name|unknown field|not supported/i],
      ['modelo', /model.{0,40}not supported|not found/i],
    ].filter(([, expressao]) => (expressao as RegExp).test(erro.message)).map(([nome]) => nome) : [];
    console.log(JSON.stringify({ recurso, ok: false, http, indicioQuota: quota, indicadores }));
    process.exitCode = 1;
  }
}

await verificar('modelo de geração', async () => {
  await sdk.models.get({ model: config.GEMINI_GENERATION_MODEL,
    config: { abortSignal: AbortSignal.timeout(6000), httpOptions: { retryOptions: { attempts: 1 } } } });
  return true;
});
await verificar('modelo de embeddings', async () => {
  await sdk.models.get({ model: config.GEMINI_EMBEDDING_MODEL,
    config: { abortSignal: AbortSignal.timeout(6000), httpOptions: { retryOptions: { attempts: 1 } } } });
  return true;
});
await verificar('saída estruturada', async () =>
  extracaoSchema.safeParse(await provedor.extrair('Pintar 2 m²', AbortSignal.timeout(8000))).success);
await verificar('embedding de 768 dimensões', async () =>
  (await provedor.incorporar(consulta('Pintura'), AbortSignal.timeout(8000))).length === 768);
