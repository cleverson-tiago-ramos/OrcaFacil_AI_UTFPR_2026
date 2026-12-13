import { z } from 'zod';
import { cenariosMock } from '../ia/mock-provider.ts';

export function selecionarCenario(valor: string | undefined) {
  const cenario = z.enum(cenariosMock).safeParse(valor ?? 'completa');
  if (!cenario.success) throw new Error('Cenário simulado inválido.');
  return cenario.data;
}
