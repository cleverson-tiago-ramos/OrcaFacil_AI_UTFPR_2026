import assert from 'node:assert/strict';
import test from 'node:test';
import { minimizar } from '../../src/validation/privacidade.ts';
import { criarInterpretador } from '../../src/services/interpretar-orcamento.ts';
import { falso } from '../fakes/gemini.ts';

test('minimização conserva UTF-16, remove contato delimitado e bloqueia conteúdo inconclusivo', async () => {
  const texto = 'Pintar 2 m² 😀 pessoa@example.test';
  const resultado = minimizar(texto);
  assert.equal(resultado?.texto.length, texto.length);
  assert.doesNotMatch(resultado?.texto ?? '', /example/);
  const fake = falso();
  const interpretar = criarInterpretador(fake.provedor, 'teste', null);
  await assert.rejects(() => interpretar({ solicitacao: 'Pintar 2 m²', catalogo: [{ ref: 's1', nome: 'Pintura', descricao: 'endereço: desconhecido' }] },
    'r1', new AbortController().signal), /REVISAO_PRIVACIDADE/);
  assert.deepEqual(fake.chamadas, { extracao: 0, embeddings: 0 });
});
