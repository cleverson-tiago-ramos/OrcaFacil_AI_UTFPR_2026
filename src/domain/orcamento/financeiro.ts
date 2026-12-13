import { quantidadeEscalonada } from './quantidade.ts';

const maximo = BigInt(Number.MAX_SAFE_INTEGER);

function centavos(valor: bigint): number {
  if (valor < 0n || valor > maximo) throw new Error('Valor monetário fora do limite.');
  return Number(valor);
}

function inteiro(valor: number): bigint {
  if (!Number.isSafeInteger(valor) || valor < 0) throw new Error('Centavos inválidos.');
  return BigInt(valor);
}

export function subtotal(precoCentavos: number, quantidade: string): number {
  return centavos((inteiro(precoCentavos) * quantidadeEscalonada(quantidade) + 500000n) / 1000000n);
}

export function total(subtotais: number[]): number {
  return centavos(subtotais.reduce((soma, valor) => soma + inteiro(valor), 0n));
}

export function moeda(valor: number): string {
  const inteiro = new Intl.NumberFormat('pt-BR').format(Number(BigInt(valor) / 100n));
  return `R$ ${inteiro},${String(BigInt(valor) % 100n).padStart(2, '0')}`;
}
