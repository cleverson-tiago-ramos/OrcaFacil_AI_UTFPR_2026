import { z } from 'zod';

const configuracaoSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  GEMINI_GENERATION_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
  GEMINI_EMBEDDING_MODEL: z.string().min(1).default('gemini-embedding-2'),
});

export function lerConfiguracao(ambiente: NodeJS.ProcessEnv, modo: 'real' | 'mock') {
  if (modo === 'mock' && ambiente.NODE_ENV === 'production') throw new Error('Modo simulado indisponível em produção.');
  const config = configuracaoSchema.safeParse(ambiente);
  const chave = ambiente.GEMINI_API_KEY?.trim();
  if (!config.success || (modo === 'real' && !chave)) throw new Error('Configuração do backend incompleta ou inválida.');
  return { ...config.data, chave };
}
