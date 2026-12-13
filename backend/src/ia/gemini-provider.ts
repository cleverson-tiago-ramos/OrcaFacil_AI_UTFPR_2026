import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { Provedor } from './provider.ts';
import { montarPrompt } from './prompt-builder.ts';

export class RespostaProvedorInvalida extends Error {}

export function criarGemini(
  chave: string, geracao: string, embedding: string,
  sdk: Pick<GoogleGenAI, 'models'> = new GoogleGenAI({ apiKey: chave }),
): Provedor {
  return {
    async extrair(texto, signal, estrategia) {
      const prompt = montarPrompt(texto, estrategia);
      const resposta = await sdk.models.generateContent({
        model: geracao, contents: prompt.contents,
        config: {
          systemInstruction: prompt.systemInstruction, responseMimeType: 'application/json',
          responseJsonSchema: prompt.responseJsonSchema,
          maxOutputTokens: 4096, candidateCount: 1, thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          automaticContinuation: false, abortSignal: signal,
          httpOptions: { retryOptions: { attempts: 1 } },
        },
      });
      if (!resposta.text || resposta.candidates?.[0]?.finishReason !== 'STOP') throw new RespostaProvedorInvalida();
      try { return JSON.parse(resposta.text) as unknown; } catch { throw new RespostaProvedorInvalida(); }
    },
    async incorporar(texto, signal) {
      const resposta = await sdk.models.embedContent({
        model: embedding, contents: texto,
        config: { outputDimensionality: 768, abortSignal: signal, httpOptions: { retryOptions: { attempts: 1 } } },
      });
      const valores = resposta.embeddings?.[0]?.values;
      if (!valores || valores.length !== 768) throw new RespostaProvedorInvalida();
      return valores;
    },
  };
}
