import { printToFileAsync } from 'expo-print';
import type { OrcamentoConfirmado } from '../../domain/orcamento/finalizar.ts';
import { pdfLegivel } from './arquivo.ts';
import type { Pdf } from './controle.ts';
import { montarHtml } from './documento.ts';

export async function gerarPdf(detalhe: OrcamentoConfirmado): Promise<Pdf> {
  const agora = new Date();
  const { html, paginas } = montarHtml(detalhe, agora);
  const { uri } = await printToFileAsync({ html, width: 595, height: 842, textZoom: 100 });
  if (!pdfLegivel(uri)) throw new Error('Não foi possível gerar o PDF.');
  // Número de seções compostas. A paginação física requer conferência no dispositivo.
  return { uri, id: detalhe.id, paginas, emitidoEm: agora.toISOString() };
}
