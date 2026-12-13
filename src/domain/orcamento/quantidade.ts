export function normalizarQuantidade(texto: string): string {
  const valor = texto.trim();
  if (!/^\d{1,32}(?:[.,]\d{1,32})?$/.test(valor)) throw new Error('Informe uma quantidade positiva.');
  const [inteiro, parte = ''] = valor.split(/[.,]/);
  const fracao = parte.replace(/0+$/, '');
  const base = BigInt(inteiro);
  if (base > 999999999n || fracao.length > 6 || (base === 0n && !fracao)) {
    throw new Error('Quantidade fora do limite permitido.');
  }
  return fracao ? `${base}.${fracao}` : String(base);
}

export function quantidadeEscalonada(texto: string): bigint {
  const [inteiro, fracao = ''] = normalizarQuantidade(texto).split('.');
  return BigInt(inteiro) * 1000000n + BigInt(fracao.padEnd(6, '0'));
}

export function somarQuantidades(a: string, b: string): string {
  const soma = quantidadeEscalonada(a) + quantidadeEscalonada(b);
  return normalizarQuantidade(`${soma / 1000000n}.${String(soma % 1000000n).padStart(6, '0')}`);
}
