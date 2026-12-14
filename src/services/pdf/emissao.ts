import { isRunningInExpoGo } from 'expo';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { printToFileAsync } from 'expo-print';
import type { OrcamentoConfirmado } from '../../domain/orcamento/finalizar.ts';
import { pdfLegivel } from './arquivo.ts';
import type { Pdf } from './controle.ts';
import { montarHtml } from './documento.ts';

export async function gerarPdf(detalhe: OrcamentoConfirmado): Promise<Pdf> {
  const agora = new Date();
  const { html, paginas } = montarHtml(detalhe, agora);
  // No Expo Go para Android, o cache do Print pode ficar fora da área legível do projeto.
  const cacheIsolado = Platform.OS === 'android' && isRunningInExpoGo();
  const resultado = await printToFileAsync({ html, width: 595, height: 842, textZoom: 100, base64: cacheIsolado });
  let uri = resultado.uri;
  if (cacheIsolado && !pdfLegivel(uri) && resultado.base64) {
    const copia = new File(Paths.cache, new File(uri).name);
    await copia.write(resultado.base64, { encoding: 'base64' });
    uri = copia.uri;
  }
  if (!pdfLegivel(uri)) throw new Error('Não foi possível gerar o PDF.');
  // Número de seções compostas. A paginação física requer conferência no dispositivo.
  return { uri, id: detalhe.id, paginas, emitidoEm: agora.toISOString() };
}
