export type Faixa = [number, number];

export function minimizar(texto: string): { texto: string; ocultas: Faixa[] } | null {
  const ocultas: Faixa[] = [];
  const limpo = texto.replace(
    /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.[a-z]{2,}|(?:\+55[ .-]?)?(?:\(\d{2}\)[ .-]?|\b\d{2}[ .-])\d{4,5}[ .-]?\d{4}\b|\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/giu,
    (valor: string, indice: number) => {
      ocultas.push([indice, indice + valor.length]);
      return ' '.repeat(valor.length);
    },
  );
  const inconclusivo = /@|\b(?:cpf|rg|cep|cliente|telefone|celular|contato|e-mail|endereço)\s*[:=]|\b(?:rua|avenida|travessa|alameda)\s+[\p{L}\d]|\b\d{8,}\b/iu;
  return inconclusivo.test(limpo) ? null : { texto: limpo, ocultas };
}
