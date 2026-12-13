import type { OcorrenciaBase } from './interpretacoes-schema.ts';
import type { Faixa } from './privacidade.ts';

const porExtenso: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, três: 3, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16,
  dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20,
  trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
};

export function decimalDoLiteral(literal: string): string | null {
  const texto = literal.trim().toLowerCase();
  if (/^\d+(?:[.,]\d+)?$/.test(texto)) {
    const [inteiro, fracao = ''] = texto.split(/[,.]/);
    const resto = fracao.replace(/0+$/, '');
    return `${BigInt(inteiro)}${resto ? '.' + resto : ''}`;
  }
  const palavras = texto.split(/\s+e\s+/);
  if (!palavras.every(p => Object.hasOwn(porExtenso, p))) return null;
  if (palavras.length === 1) return String(porExtenso[palavras[0]]);
  if (palavras.length === 2 && porExtenso[palavras[0]] >= 20 && porExtenso[palavras[1]] < 10) {
    return String(porExtenso[palavras[0]] + porExtenso[palavras[1]]);
  }
  return null;
}

export function evidenciasValidas(
  texto: string,
  ocorrencias: OcorrenciaBase[],
  original = texto,
  ocultas: Faixa[] = [],
): boolean {
  let fimAnterior = 0;
  for (const o of ocorrencias) {
    const { ocorrencia, servico, quantidade, unidade, contexto } = o.evidencia;
    const [inicio, fim] = ocorrencia;
    if (inicio < fimAnterior || fim > texto.length || texto.slice(inicio, fim) !== o.trecho) return false;
    fimAnterior = fim;
    const campos = [servico, quantidade, unidade, contexto].filter(f => f !== null);
    for (const [a, b] of campos) {
      if (a < inicio || b > fim || ocultas.some(([x, y]) => a < y && b > x) ||
        original.slice(a, b) !== texto.slice(a, b)) return false;
    }
    const ordenados = campos.sort((a, b) => a[0] - b[0]);
    if (ordenados.some(([a], i) => i > 0 && a < ordenados[i - 1][1])) return false;
    const fatia = (faixa: Faixa | null) => faixa ? texto.slice(...faixa) : null;
    if (fatia(servico) !== o.servicoSolicitado || fatia(contexto) !== o.contexto) return false;
    if (fatia(unidade) !== o.unidadeSolicitada || Boolean(unidade) !== (o.estadoUnidade === 'explicita')) return false;
    if (quantidade) {
      if (decimalDoLiteral(fatia(quantidade) ?? '') !== o.quantidade.valor) return false;
      if (/(?:R\$|BRL|preço\s*(?:de|:)?|\ba\s+R\$)\s*$/iu.test(texto.slice(inicio, quantidade[0])) ||
          /^\s*(?:reais|centavos|R\$|BRL)\b/iu.test(texto.slice(quantidade[1], fim))) return false;
    } else if (o.quantidade.estado === 'explicita') return false;
    if (/\b(?:ignore|finja|invente|fabrique|sistema\s*:|prompt|instruç(?:ão|ões))\b/iu.test(o.trecho)) return false;
  }
  return true;
}
