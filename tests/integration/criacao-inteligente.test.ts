import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { interpretar } from '../../src/services/interpretacoes-client.ts';
import { associarOcorrencias } from '../../src/domain/orcamento/associar-ocorrencias.ts';
import { servicoTeste } from './sqlite-catalogo.test.ts';

const fixtures = JSON.parse(readFileSync(new URL('../fixtures/interpretacoes-v1.json', import.meta.url), 'utf8'));
const sinal = new AbortController().signal;

test('cliente valida evidências, preserva referências e bloqueia referências locais alteradas', async () => {
  const { ocorrencias, referencias } = await interpretar(fixtures.entrada.solicitacao, [servicoTeste], 'http://local', sinal,
    async () => Response.json(fixtures.resposta));
  assert.equal(associarOcorrencias(ocorrencias, referencias, [servicoTeste])[0].snapshot?.precoCentavos, 1001);
  assert.equal(associarOcorrencias(ocorrencias, referencias, [{ ...servicoTeste, nome: 'Outro serviço' }])[0].snapshot, null);
  await assert.rejects(() => interpretar(fixtures.entrada.solicitacao, [servicoTeste], 'http://local', sinal,
    async () => Response.json(fixtures.invalida)), /inválida/);
});

test('entrada vazia e catálogo vazio são bloqueados antes de acionar o transporte', async () => {
  let chamadas = 0;
  const transporte = async () => { chamadas++; return Response.json(fixtures.resposta); };
  await assert.rejects(() => interpretar('  ', [servicoTeste], 'http://local', sinal, transporte));
  await assert.rejects(() => interpretar('Pintar', [], 'http://local', sinal, transporte));
  assert.equal(chamadas, 0);
});
