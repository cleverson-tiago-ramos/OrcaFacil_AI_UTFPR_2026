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
  for (const caso of casos) {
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
  const provedor = criarGemini(config.chave!, config.GEMINI_GENERATION_MODEL, config.GEMINI_EMBEDDING_MODEL);
  const recuperar = criarRecuperacao(provedor, config.GEMINI_EMBEDDING_MODEL);
  const ajuste = carregar('ajuste', 14), aceitacao = carregar('aceitacao', 16);

  async function medir(casos: Caso[], estrategia: 'zero-shot' | 'few-shot') {
    const saida: Medicao[] = [];
    const falhas: Record<string, number> = {};
    let consecutivas = 0;
    for (const caso of casos) {
      if (consecutivas >= 3) break;
      try {
        const bruto = await provedor.extrair(caso.entrada.solicitacao, AbortSignal.timeout(5000), estrategia);
        const resultado = extracaoSchema.safeParse(bruto);
        const valida = resultado.success && evidenciasValidas(caso.entrada.solicitacao, resultado.data.ocorrencias);
        const rankings = valida ? await recuperar(resultado.data.ocorrencias.map(o => [o.servicoSolicitado, o.contexto].filter(Boolean).join(' ')),
          caso.entrada.catalogo, AbortSignal.timeout(7000)) : [];
        saida.push({ categoria: caso.categoria, esperado: caso.esperado, rankings,
          extracaoValida: valida && rankings.length === caso.esperado.length });
        consecutivas = 0;
      } catch (erro) {
        const status = typeof erro === 'object' && erro !== null && 'status' in erro && typeof erro.status === 'number'
          ? String(erro.status) : 'sem-status-http';
        falhas[status] = (falhas[status] ?? 0) + 1;
        consecutivas++;
      }
    }
    return { saida, falhas };
  }
  const destino = new URL('../src/config/calibracao.json', import.meta.url);
  writeFileSync(destino, '{"aprovado":false,"motivo":"Aceitação em execução ou interrompida"}\n');
  const treino = await medir(ajuste, 'few-shot');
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
  const avaliacao = await medir(aceitacao, 'few-shot');
  const controle = await medir(aceitacao, 'zero-shot');
  const aceite = pontuar(avaliacao.saida, melhor);
  const completo = treino.saida.length === ajuste.length && avaliacao.saida.length === aceitacao.length;
  const aprovado = completo && aceite.incorretas === 0 && aceite.cobertura >= 0.8;
  const configuracao = {
    aprovado, geracao: config.GEMINI_GENERATION_MODEL, embedding: config.GEMINI_EMBEDDING_MODEL,
    versao: 'v1', dimensoes: 768, estrategia: 'few-shot', parametros: melhor,
    cobertura: aceite.cobertura, incorretas: aceite.incorretas,
  };
  writeFileSync(destino, JSON.stringify(configuracao, null, 2) + '\n');
  console.log(JSON.stringify({ configuracao, ajuste: referencia, aceite, zeroShot: pontuar(controle.saida, melhor),
    coberturaOperacional: { ajuste: treino.saida.length, aceite: avaliacao.saida.length, zeroShot: controle.saida.length },
    falhas: { ajuste: treino.falhas, aceite: avaliacao.falhas, zeroShot: controle.falhas },
    escoresAjuste: treino.saida, escoresAceite: avaliacao.saida }, null, 2));
  if (!aprovado) process.exitCode = 1;
}

if (import.meta.main) executar().catch((erro: unknown) => {
  const http = typeof erro === 'object' && erro !== null && 'status' in erro && typeof erro.status === 'number'
    ? erro.status : null;
  const timeout = erro instanceof Error && ['TimeoutError', 'AbortError'].includes(erro.name);
  console.error(JSON.stringify({ resultado: 'calibracao_inconclusiva', http, timeout }));
  process.exitCode = 1;
});
