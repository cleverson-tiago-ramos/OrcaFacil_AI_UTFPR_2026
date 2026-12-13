import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pontuar } from '../../scripts/calibrar.ts';
import { entradaSchema } from '../../src/validation/interpretacoes.ts';

test('fixtures de ajuste e aceitação têm distribuição, referências e entradas independentes', () => {
  const historico = new Set<string>();
  for (const [nome, esperado] of [['ajuste', [2, 2]], ['aceitacao', [3, 2]]] as const) {
    const casos = JSON.parse(readFileSync(new URL(`../fixtures/calibracao/${nome}.json`, import.meta.url), 'utf8')) as {
      categoria: string; entrada: unknown; esperado: string[];
    }[];
    const contagem = new Map<string, number>();
    for (const caso of casos) {
      const entrada = entradaSchema.parse(caso.entrada);
      assert.ok(!historico.has(entrada.solicitacao + JSON.stringify(entrada.catalogo)));
      historico.add(entrada.solicitacao + JSON.stringify(entrada.catalogo));
      assert.ok(caso.esperado.every(e => e === 'ambigua' || e === 'inexistente' || entrada.catalogo.some(c => c.ref === e)));
      contagem.set(caso.categoria, (contagem.get(caso.categoria) ?? 0) + 1);
    }
    assert.deepEqual(Object.fromEntries(contagem), {
      inequivoca: esperado[0], proximos: 2, ambigua: 2, inexistente: 2,
      sinonimo: esperado[0], digitacao: 2, multiplas: 2,
    });
  }
});

test('pontuação penaliza associação indevida e conta ocorrência inequívoca não reconhecida', () => {
  const m = pontuar([
    { categoria: 'presentes', esperado: ['s1','s1'], rankings: [[{ ref: 's1', escore: .9 }], []], extracaoValida: true },
    { categoria: 'ausentes', esperado: ['inexistente'], rankings: [[{ ref: 's1', escore: .9 }]], extracaoValida: true },
  ], { piso: .1, limiar: .8, margem: .1 });
  assert.equal(m.cobertura, .5);
  assert.equal(m.incorretas, 1);
});
