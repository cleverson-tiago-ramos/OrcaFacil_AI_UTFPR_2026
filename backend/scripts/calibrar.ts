import { observar } from './observacao.ts';
import { versaoPrompt } from '../src/ia/prompt-builder.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import { lerConfiguracao } from '../src/config/env.ts';
import { criarGemini } from '../src/ia/gemini-provider.ts';
import { extracaoSchema } from '../src/ia/structured-output.ts';
import { classificar, type Candidato, type Parametros } from '../src/services/correspondencias.ts';
import { criarRecuperacao } from '../src/services/recuperacao.ts';
import { evidenciasValidas } from '../src/validation/evidencias.ts';
import { entradaSchema } from '../src/validation/interpretacoes.ts';

const casoSchema = z.strictObject({ categoria: z.string(), entrada: entradaSchema, esperado: z.array(z.string()).min(1) });
type Caso = z.infer<typeof casoSchema>;
export type Medicao = { categoria: string; esperado: string[]; rankings: Candidato[][]; extracaoValida: boolean };

function carregar(nome: string, total: number): Caso[] {
  return z.array(casoSchema).length(total).parse(JSON.parse(readFileSync(new URL(`../tests/fixtures/calibracao/${nome}.json`, import.meta.url), 'utf8')));
}

export function pontuar(casos: Medicao[], parametros: Parametros) {
  let corretas = 0, incorretas = 0, inequívocas = 0;
  const classes: Record<string, { corretas: number; incorretas: number; inequívocas: number; semAssociacao: number }> = {};
  for (const [indice, caso] of casos.entries()) {
    const classe = classes[caso.categoria] ??= { corretas: 0, incorretas: 0, inequívocas: 0, semAssociacao: 0 };
    const tamanho = Math.max(caso.esperado.length, caso.rankings.length);
    for (let i = 0; i < tamanho; i++) {
      const alvo = caso.esperado[i];
      const inequivoca = Boolean(alvo && alvo !== 'ambigua' && alvo !== 'inexistente');
      const resultado = classificar(caso.rankings[i] ?? [], parametros);
      const escolhido = resultado.estado === 'inequivoca' ? resultado.candidatos[0] : null;
      if (inequivoca) { inequívocas++; classe.inequívocas++; }
      if (escolhido && inequivoca && escolhido === alvo && caso.extracaoValida) { corretas++; classe.corretas++; }
      else if (escolhido) { incorretas++; classe.incorretas++; }
      else classe.semAssociacao++;
    }
  }
  return { corretas, incorretas, inequívocas, cobertura: inequívocas ? corretas / inequívocas : 0, classes };
}

async function executar() {
  if (process.env.RUN_REAL_TESTS !== '1') throw new Error('Habilitação explícita necessária.');
  const config = lerConfiguracao(process.env, 'real');
  const { provedor, contagem } = observar(criarGemini(config.chave!, config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL));
  const recuperar = criarRecuperacao(provedor, config.GEMINI_EMBEDDING_MODEL);
  const ajuste = carregar('ajuste', 14), aceitacao = carregar('aceitacao', 16);

  // A comparação usa o mesmo catálogo e os mesmos vetores para textos idênticos.
  const resultados = new Map<string, Candidato[][]>();
  const lote = () => ({
    saida: [] as Medicao[], falhas: {} as Record<string, number>, extracoes: {} as Record<number, boolean>,
  });
  let consecutivas = 0;
  async function medir(caso: Caso, indice: number, estrategia: 'zero-shot' | 'few-shot', grupo: ReturnType<typeof lote>) {
    if (contagem.suspenso) return;
    const { saida, falhas, extracoes } = grupo;
    try {
      const bruto = await provedor.extrair(caso.entrada.solicitacao, AbortSignal.timeout(5000), estrategia);
      const resultado = extracaoSchema.safeParse(bruto);
      const valida = resultado.success && evidenciasValidas(caso.entrada.solicitacao, resultado.data.ocorrencias);
      extracoes[indice] = valida && resultado.data.ocorrencias.length === caso.esperado.length;
      const pedidos = valida ? resultado.data.ocorrencias.map(o => [o.servicoSolicitado, o.contexto].filter(Boolean).join(' ')) : [];
      const chave = JSON.stringify([pedidos, caso.entrada.catalogo]);
      const rankings = resultados.get(chave) ?? (pedidos.length
        ? await recuperar(pedidos, caso.entrada.catalogo, AbortSignal.timeout(7000)) : []);
      resultados.set(chave, rankings);
      saida.push({ categoria: caso.categoria, esperado: caso.esperado, rankings,
        extracaoValida: valida && rankings.length === caso.esperado.length });
      consecutivas = 0;
    } catch (erro) {
      const status = typeof erro === 'object' && erro !== null && 'status' in erro && typeof erro.status === 'number'
        ? String(erro.status) : 'sem-status-http';
      falhas[status] = (falhas[status] ?? 0) + 1;
      consecutivas++;
    }
    if (consecutivas >= 3) contagem.suspenso = true;
    console.error(JSON.stringify({ estrategia, caso: indice + 1, geracoes: contagem.geracoes, embeddings: contagem.embeddings, consecutivas }));
  }
  const destino = new URL('../src/config/calibracao.json', import.meta.url);
  writeFileSync(destino, '{"aprovado":false,"motivo":"Aceitação em execução ou interrompida"}\n');
  const treino = lote();
  for (const [i, caso] of ajuste.entries()) await medir(caso, i, 'few-shot', treino);
  let melhor: Parametros = { piso: 0.1, limiar: 1, margem: 0.2 };
  let referencia = pontuar(treino.saida, melhor);
  for (const piso of [0.1, 0.25, 0.4]) {
    for (const limiar of [0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 1]) {
      for (const margem of [0.03, 0.06, 0.10, 0.2]) {
        const p = { piso, limiar, margem };
        const m = pontuar(treino.saida, p);
        if (m.incorretas < referencia.incorretas || (m.incorretas === referencia.incorretas && m.cobertura > referencia.cobertura)) {
          referencia = m; melhor = p;
        }
      }
    }
  }
  const avaliacao = lote(), controle = lote();
  for (const [i, caso] of aceitacao.entries()) {
    await medir(caso, i, 'few-shot', avaliacao);
    await medir(caso, i, 'zero-shot', controle);
  }
  const aceite = pontuar(avaliacao.saida, melhor);
  const completo = treino.saida.length === ajuste.length && avaliacao.saida.length === aceitacao.length;
  const aprovado = completo && controle.saida.length === aceitacao.length && aceite.incorretas === 0 && aceite.cobertura >= 0.8;
  const configuracao = {
    aprovado, geracao: config.GEMINI_GENERATION_MODEL, embedding: config.GEMINI_EMBEDDING_MODEL,
    versao: versaoPrompt, dimensoes: 768, estrategia: 'few-shot', parametros: melhor,
    cobertura: aceite.cobertura, incorretas: aceite.incorretas,
  };
  writeFileSync(destino, JSON.stringify(configuracao, null, 2) + '\n');
  const pares = aceitacao.flatMap((_, i) =>
    i in avaliacao.extracoes && i in controle.extracoes
      ? [{ caso: i + 1, fewShot: avaliacao.extracoes[i], zeroShot: controle.extracoes[i] }] : []);
  console.log(JSON.stringify({ configuracao, contagem, pares, ajuste: referencia, aceite, zeroShot: pontuar(controle.saida, melhor),
    coberturaOperacional: { ajuste: treino.saida.length, aceite: avaliacao.saida.length, zeroShot: controle.saida.length },
    falhas: { ajuste: treino.falhas, aceite: avaliacao.falhas, zeroShot: controle.falhas },
    escoresAjuste: treino.saida, escoresAceite: avaliacao.saida, escoresControle: controle.saida }, null, 2));
  if (!aprovado) process.exitCode = 1;
}

if (import.meta.main) executar().catch((erro: unknown) => {
  const http = typeof erro === 'object' && erro !== null && 'status' in erro && typeof erro.status === 'number'
    ? erro.status : null;
  const timeout = erro instanceof Error && ['TimeoutError', 'AbortError'].includes(erro.name);
  console.error(JSON.stringify({ resultado: 'calibracao_inconclusiva', http, timeout }));
  process.exitCode = 1;
});
