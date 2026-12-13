export interface Provedor {
  extrair(texto: string, signal: AbortSignal, estrategia?: 'zero-shot' | 'few-shot'): Promise<unknown>;
  incorporar(texto: string, signal: AbortSignal): Promise<number[]>;
}
