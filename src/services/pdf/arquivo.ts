import type { Ancora } from './controle.ts';
import { File, FileMode } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const mimeType = 'application/pdf';

export function pdfLegivel(uri: string) {
  try {
    if (!uri.startsWith('file://')) return false;
    const arquivo = new File(uri);
    if (!arquivo.exists || arquivo.size < 5) return false;
    const leitor = arquivo.open(FileMode.ReadOnly);
    try {
      return String.fromCharCode(...leitor.readBytesSync(5)) === '%PDF-';
    } finally {
      leitor.close();
    }
  } catch {
    return false;
  }
}

export const arquivoPdf = {
  legivel: pdfLegivel,
  podeAbrir: (uri: string) => new File(uri).canPreview({ mimeType }),
  podeCompartilhar: () => Sharing.isAvailableAsync(),
  abrir: (uri: string) => new File(uri).preview({ mimeType }),
  compartilhar: (uri: string, anchor?: Ancora) =>
    Sharing.shareAsync(uri, { mimeType, UTI: 'com.adobe.pdf', anchor, dialogTitle: 'Compartilhar orçamento' }),
};
