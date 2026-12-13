import type { Origem } from '../../database/orcamento-schema.ts';

export type Filtro = { texto?: string; origem?: Origem; inicio?: string; fim?: string };
export class DataInvalida extends Error {}

export function normalizarBusca(texto: string) {
  return texto.trim().normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
}

function dataCivil(texto?: string, exclusivo = false) {
  if (!texto?.trim()) return;
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  const [, dia, mes, ano] = partes?.map(Number) ?? [];
  const data = new Date(ano, mes - 1, dia);
  if (!partes || data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
    throw new DataInvalida('Informe uma data válida no formato DD/MM/AAAA.');
  }
  if (exclusivo) data.setDate(data.getDate() + 1);
  return data.toISOString();
}

export function periodo(filtro: Filtro) {
  const inicio = dataCivil(filtro.inicio);
  const fim = dataCivil(filtro.fim, true);
  if (inicio && fim && inicio >= fim) throw new DataInvalida('A data inicial deve ser anterior ou igual à final.');
  return { inicio, fim };
}
