import { servicoSchema, type Servico } from './catalogo.ts';

export type ServiceSnapshot = Readonly<Servico>;

export function capturarServico(servico: Servico): ServiceSnapshot {
  return Object.freeze(servicoSchema.parse(servico));
}
