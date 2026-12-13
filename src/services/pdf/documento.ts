import { moeda } from '../../domain/orcamento/financeiro.ts';
import type { OrcamentoConfirmado } from '../../domain/orcamento/finalizar.ts';

const estilo = `
  @page { size: A4 portrait; margin: 0 }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }
  body { margin: 0; color: #0f172a; font: 11px/15px Arial, sans-serif; font-variant-numeric: tabular-nums }
  section { padding: 32px 30px }
  section + section { break-before: page; page-break-before: always }
  header { border-top: 4px solid #2563eb; padding-top: 16px; color: #475569 }
  strong { font-size: 17px; color: #2563eb }
  aside { float: right; text-align: right; color: #475569 }
  h1 { margin: 0 0 5px; font-size: 24px; line-height: 28px }
  article { margin: 25px 0 20px; overflow-wrap: anywhere }
  table { width: 100%; table-layout: fixed; border-collapse: collapse }
  th, td { padding: 8px 6px; text-align: right; overflow-wrap: anywhere; vertical-align: top }
  th { background: #0f172a; color: white; font-size: 10px }
  td { border-bottom: 1px solid #e2e8f0 }
  th:first-child, td:first-child { text-align: left }
  td:first-child, td:last-child { font-weight: bold }
  tbody tr:nth-child(even) { background: #f8fafc }
  tr, footer { break-inside: avoid; page-break-inside: avoid }
  footer { border-top: 2px solid #2563eb; margin-top: 12px; padding: 14px 6px; background: #eff6ff;
    font-size: 14px; line-height: 22px; font-weight: bold }
  footer strong { float: right }
`;

function escapar(texto: string) {
  return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function dataLocal(data: Date) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(data);
}

function paginar(registro: OrcamentoConfirmado) {
  if (!registro.itens.length) throw new Error('Não há itens confirmados.');
  const paginas: string[][] = [[]];
  // Reserva conservadora para os dois motores de impressão, cabeçalho e margens.
  const areaUtil = 560 - Math.max(0, Math.ceil(registro.id.length / 40) - 1) * 15;
  let altura = 0;
  registro.itens.forEach(({ snapshot, quantidade, subtotalCentavos }, i) => {
    const campos = [
      snapshot.nome, quantidade.replace('.', ','), snapshot.codigoUnidade,
      moeda(snapshot.precoCentavos), moeda(subtotalCentavos),
    ];
    // Os limites por coluna consideram palavras sem espaços e valores longos.
    const capacidades = [15, 8, 7, 14, 14];
    const linhas = Math.max(...campos.map((valor, j) => Math.ceil(valor.length / capacidades[j])));
    const alturaItem = 18 + linhas * 15;
    const reservaTotal = i === registro.itens.length - 1 ? 68 : 0;
    if (altura && altura + alturaItem + reservaTotal > areaUtil) {
      paginas.push([]);
      altura = 0;
    }
    paginas[paginas.length - 1].push('<tr>' + campos.map(c => `<td>${escapar(c)}</td>`).join('') + '</tr>');
    altura += alturaItem;
  });
  return paginas;
}

export function montarHtml(registro: OrcamentoConfirmado, emissao: Date) {
  const folhas = paginar(registro);
  const paginas = folhas.length;
  const confirmado = dataLocal(new Date(registro.confirmadoEm));
  const emitido = dataLocal(emissao);
  const conteudo = folhas.map((linhas, i) => `<section>
    <header><aside>Página ${i + 1} de ${paginas}</aside><strong>OrçaFácil AI</strong></header>
    <article>
      <aside>Emissão · ${emitido}<br>Confirmação · ${confirmado}</aside>
      <h1>Orçamento</h1>Nº ${escapar(registro.id)}
    </article>
    <table>
      <colgroup><col style="width:34%"><col style="width:13%"><col style="width:11%"><col style="width:21%"><col style="width:21%"></colgroup>
      <thead><tr><th>Serviço</th><th>Qtd.</th><th>Unid.</th><th>Valor unitário</th><th>Subtotal</th></tr></thead>
      <tbody>${linhas.join('')}</tbody>
    </table>
    ${i === paginas - 1 ? `<footer><strong>${moeda(registro.totalCentavos)}</strong>Total geral</footer>` : ''}
  </section>`).join('');
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${estilo}</style></head><body>${conteudo}</body></html>`;
  return { html, paginas };
}
