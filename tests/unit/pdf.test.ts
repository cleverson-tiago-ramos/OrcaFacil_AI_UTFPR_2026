import assert from 'node:assert/strict';
import test from 'node:test';
import { moeda } from '../../src/domain/orcamento/financeiro.ts';
import type { OrcamentoConfirmado } from '../../src/domain/orcamento/finalizar.ts';
import { montarHtml } from '../../src/services/pdf/documento.ts';

const emissao = new Date(2026, 11, 16, 12);
function orcamento(n: number, nome = 'Pintura'): OrcamentoConfirmado {
  return {
    id: 'abc<123>&', confirmadoEm: new Date(2026, 11, 13, 12).toISOString(), totalCentavos: 6250 * n,
    itens: Array.from({ length: n }, (_, ordem) => ({
      id: 'interno-' + ordem, ordem, quantidade: '2.5', subtotalCentavos: 6250, unidadeAssumida: true,
      contexto: 'segredo do pedido', origens: [],
      snapshot: {
        id: 'segredo do catálogo', nome, descricao: 'segredo da descrição', codigoUnidade: 'm²',
        precoCentavos: 2500, gratuito: false, aceitaFracoes: true,
      },
    })),
  };
}

test('PDF local usa apenas dados públicos escapados, quantidades e centavos confirmados', () => {
  const { html, paginas } = montarHtml(orcamento(1, "Instalação & <img src='x'> \"A\""), emissao);
  assert.equal(paginas, 1);
  assert.match(html, /Instalação &amp; &lt;img src=&#39;x&#39;&gt; &quot;A&quot;/);
  assert.match(html, /abc&lt;123&gt;&amp;/);
  assert.doesNotMatch(html, /<img|<script|https?:|url\(|segredo|interno-/i);
  for (const literal of ['R$ 25,00', 'R$ 62,50', '2,5', 'm²', '16/12/2026', '13/12/2026']) {
    assert.ok(html.includes(literal), literal);
  }
});

test('paginação repete identificação e títulos, sem total órfão ou página vazia no limite', () => {
  let limite = 1;
  while (limite < 60 && montarHtml(orcamento(limite + 1), emissao).paginas === 1) limite++;
  assert.ok(limite > 2 && limite < 60);
  for (const n of [limite - 1, limite, limite + 1, 60]) {
    const registro = orcamento(n);
    registro.itens.forEach(i => { i.snapshot = { ...i.snapshot, nome: 'Item ' + i.ordem }; });
    const { html, paginas } = montarHtml(registro, emissao);
    assert.equal(paginas === 1, n <= limite);
    const folhas = html.split('<section>').slice(1);
    assert.equal(folhas.length, paginas);
    assert.equal((html.match(/Total geral/g) ?? []).length, 1);
    assert.deepEqual(Array.from(html.matchAll(/>Item (\d+)</g), m => Number(m[1])), registro.itens.map(i => i.ordem));
    folhas.forEach((folha, i) => {
      assert.ok(folha.includes(`Página ${i + 1} de ${paginas}`));
      assert.match(folha, /abc&lt;123&gt;&amp;/);
      assert.match(folha, /<thead>/);
      assert.match(folha, />Item \d+</);
      assert.equal(folha.includes('Total geral'), i === paginas - 1);
    });
  }
});

test('nomes extensos e valores altos cabem sem excluir caracteres ou arredondar centavos', () => {
  const nome = 'W'.repeat(100);
  const registro = orcamento(1, nome);
  const maximo = Number.MAX_SAFE_INTEGER;
  registro.totalCentavos = registro.itens[0].subtotalCentavos = maximo;
  registro.itens[0].quantidade = '1';
  registro.itens[0].snapshot = { ...registro.itens[0].snapshot, precoCentavos: maximo };
  const { html } = montarHtml(registro, emissao);
  assert.ok(html.includes(nome));
  assert.equal(html.split(moeda(maximo)).length - 1, 3);
  assert.ok(montarHtml(orcamento(40, nome), emissao).paginas > montarHtml(orcamento(40), emissao).paginas);
  assert.throws(() => montarHtml(orcamento(0), emissao));
});
