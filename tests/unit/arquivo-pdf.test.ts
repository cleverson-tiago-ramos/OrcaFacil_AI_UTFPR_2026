import assert from 'node:assert/strict';
import test from 'node:test';
import { criarControlePdf, type OperacoesPdf } from '../../src/services/pdf/controle.ts';

function simular(alteracoes: Partial<OperacoesPdf> = {}) {
  const chamadas: string[] = [];
  let contador = 0;
  const operacoes: OperacoesPdf = {
    gerar: async () => ({ id: 'a', uri: 'file:///' + ++contador, paginas: 1, emitidoEm: new Date().toISOString() }),
    legivel: () => true,
    podeAbrir: async () => true,
    podeCompartilhar: async () => true,
    abrir: async uri => { chamadas.push('abrir ' + uri); },
    compartilhar: async uri => { chamadas.push('compartilhar ' + uri); },
    ...alteracoes,
  };
  return { chamadas, controle: criarControlePdf('a', operacoes) };
}

test('reutiliza o PDF do detalhe, regenera após perda do cache e não presume entrega', async () => {
  let ausente = '';
  const { controle, chamadas } = simular({ legivel: uri => uri !== ausente });
  assert.equal(await controle.executar('gerar'), 'gerado');
  assert.equal(await controle.executar('abrir'), 'retorno');
  ausente = 'file:///1';
  assert.equal(await controle.executar('compartilhar'), 'retorno');
  await controle.executar('gerar');
  await controle.executar('abrir');
  assert.deepEqual(chamadas, ['abrir file:///1', 'compartilhar file:///2', 'abrir file:///3']);
});

test('sem leitor ainda permite compartilhar, sem seletor ainda permite abrir', async () => {
  const a = simular({ podeAbrir: async () => false });
  assert.equal(await a.controle.executar('abrir'), 'semLeitor');
  assert.equal(await a.controle.executar('compartilhar'), 'retorno');
  const b = simular({ podeCompartilhar: async () => false });
  assert.equal(await b.controle.executar('compartilhar'), 'semSeletor');
  assert.equal(await b.controle.executar('abrir'), 'retorno');
  assert.equal(a.chamadas.length + b.chamadas.length, 2);
});

test('bloqueia documento ilegível, falha na geração e arquivo de outro orçamento', async () => {
  for (const alteracao of [
    { legivel: () => false },
    { gerar: async () => { throw new Error('falha privada'); } },
    { gerar: async () => ({ id: 'outro', uri: 'file:///a', paginas: 1, emitidoEm: '' }) },
  ]) {
    const { controle, chamadas } = simular(alteracao);
    assert.equal(await controle.executar('compartilhar'), 'falhaGeracao');
    assert.deepEqual(chamadas, []);
  }
});

test('ignora ativação concorrente e resultado tardio após sair do detalhe', async () => {
  const { controle, chamadas } = simular();
  const pendente = controle.executar('compartilhar');
  assert.equal(await controle.executar('compartilhar'), 'ignorado');
  controle.cancelar();
  assert.equal(await pendente, 'ignorado');
  assert.deepEqual(chamadas, []);
  assert.equal(await controle.executar('abrir'), 'retorno');
});

test('trata falha nativa e permite tentar novamente sem expor mensagem interna', async () => {
  let falha = true;
  const { controle } = simular({ compartilhar: async () => { if (falha) throw new Error('URI privada'); } });
  assert.equal(await controle.executar('compartilhar'), 'falhaCompartilhar');
  falha = false;
  assert.equal(await controle.executar('compartilhar'), 'retorno');
});
