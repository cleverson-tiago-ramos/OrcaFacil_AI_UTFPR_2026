import assert from 'node:assert/strict';
import test from 'node:test';
import { observar } from '../../scripts/observacao.ts';
import { montarPrompt } from '../../src/ia/prompt-builder.ts';
import { extracaoSchema } from '../../src/ia/structured-output.ts';
import { evidenciasValidas } from '../../src/validation/evidencias.ts';
import { criarInterpretador, FalhaInterpretacao } from '../../src/services/interpretar-orcamento.ts';

test('controle e tratamento compartilham instruções, entrada e schema, exemplo reproduz as fatias', () => {
  const zero = montarPrompt('Teste', 'zero-shot');
  const few = montarPrompt('Teste', 'few-shot');
  assert.equal(zero.contents, few.contents);
  assert.deepEqual(zero.responseJsonSchema, few.responseJsonSchema);
  const [papel, exemplos] = few.systemInstruction.split('\nExemplos:\n');
  assert.equal(papel, zero.systemInstruction);
  const caso = JSON.parse(exemplos.split('\n')[0]);
  assert.ok(evidenciasValidas(caso.solicitacao, extracaoSchema.parse(caso.resposta).ocorrencias));
});

test('ensaio separa schema inválido de indisponibilidade e suspende novas chamadas após 429', async () => {
  let chamadas = 0;
  const { provedor, contagem } = observar({
    async extrair() {
      if (++chamadas === 1) return { conteudo: 'privado' };
      throw Object.assign(new Error('privado'), { status: 429 });
    },
    async incorporar() { throw new Error('inesperado'); },
  });
  const interpretar = criarInterpretador(provedor, 'teste', null);
  const entrada = { solicitacao: 'Pintar', catalogo: [{ ref: 's', nome: 'Pintura', descricao: '' }] };
  for (const codigo of ['RESPOSTA_IA_INVALIDA', 'IA_INDISPONIVEL', 'IA_INDISPONIVEL']) {
    await assert.rejects(interpretar(entrada, 'r', AbortSignal.timeout(1000)),
      e => e instanceof FalhaInterpretacao && e.codigo === codigo);
  }
  assert.equal(chamadas, 2);
  assert.deepEqual(contagem, { geracoes: 2, embeddings: 0, falhas: { extracao_schema: 1, campo_ocorrencias: 1, campo_raiz: 1, geracoes_429: 1 }, suspenso: true });
});

test('prazo é contabilizado uma vez mesmo quando o SDK rejeita depois da corrida', async () => {
  const controlador = new AbortController();
  const { provedor, contagem } = observar({
    async extrair() {
      controlador.abort();
      throw new Error('cancelado');
    },
    async incorporar() { throw new Error('inesperado'); },
  });
  const resposta = provedor.extrair('Lixar', controlador.signal);
  assert.deepEqual(contagem.falhas, { geracoes_prazo: 1 });
  await assert.rejects(resposta);
  assert.deepEqual(contagem.falhas, { geracoes_prazo: 1 });
});
