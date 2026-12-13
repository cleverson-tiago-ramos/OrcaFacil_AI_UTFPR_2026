import { observar } from './observacao.ts';
import { versaoPrompt } from '../src/ia/prompt-builder.ts';
import { performance } from 'node:perf_hooks';
import { lerConfiguracao } from '../src/config/env.ts';
import { lerCalibracao } from '../src/config/calibracao.ts';
import { criarGemini } from '../src/ia/gemini-provider.ts';
import { criarInterpretador, FalhaInterpretacao } from '../src/services/interpretar-orcamento.ts';

if (process.env.RUN_REAL_TESTS !== '1') {
  console.error('Habilite explicitamente os ensaios reais com RUN_REAL_TESTS=1.');
  process.exit(1);
}

const config = lerConfiguracao(process.env, 'real');
const { provedor, contagem } = observar(criarGemini(config.chave!, config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL));
const calibracao = lerCalibracao(config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL);
const interpretar = () => criarInterpretador(provedor, config.GEMINI_EMBEDDING_MODEL, calibracao);
const entrada = {
  solicitacao: 'Pintar 2,5 m² na cozinha',
  catalogo: [{ ref: 's1', nome: 'Pintura', descricao: 'Pintura de parede interna' }],
};

async function medir(frio: boolean) {
  const tempos: number[] = [];
  const erros: Record<string, number> = {};
  const aquecido = interpretar();
  if (!frio) {
    try { await aquecido(entrada, 'preparacao', AbortSignal.timeout(12000)); }
    catch { return { cache: 'aquecido', preparacao: 'falhou', tentativas: 0, sucessos: 0, p95Ms: null }; }
  }
  let tentativas = 0;
  let falhasSeguidas = 0;
  for (let i = 0; i < 20 && falhasSeguidas < 3 && !contagem.suspenso; i++) {
    tentativas++;
    const caso = frio ? interpretar() : aquecido;
    const inicio = performance.now();
    try {
      const resposta = await caso(entrada, `cenario-${i + 1}`, AbortSignal.timeout(12000));
      if (resposta.ocorrencias.length !== 1) throw new Error('Ocorrência não reconhecida.');
      tempos.push(Math.round(performance.now() - inicio));
      falhasSeguidas = 0;
    } catch (e) {
      const codigo = e instanceof FalhaInterpretacao ? e.codigo : 'RESULTADO_INESPERADO';
      erros[codigo] = (erros[codigo] ?? 0) + 1;
      falhasSeguidas++;
    }
  }
  const ordenados = tempos.toSorted((a, b) => a - b);
  return { cache: frio ? 'frio' : 'aquecido', planejadas: 20, tentativas, sucessos: tempos.length,
    p95Ms: ordenados[Math.ceil(ordenados.length * .95) - 1] ?? null, tempos, erros };
}

const alvo = process.argv[2];
if (alvo && alvo !== 'frio' && alvo !== 'aquecido') throw new Error('Use frio ou aquecido.');
const frio = alvo === 'aquecido' ? null : await medir(true);
const aquecido = alvo === 'frio' || contagem.suspenso || (frio && frio.tentativas < 20) ? null : await medir(false);
console.log(JSON.stringify({ servicos: entrada.catalogo.length, ambiente: 'host, fronteira de serviço',
  versaoPrompt, contagem, calibracaoAtiva: Boolean(calibracao), frio, aquecido }, null, 2));
if ([frio, aquecido].some(r => r && r.sucessos !== 20)) process.exitCode = 1;
