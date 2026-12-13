export const dimensoes = 768;
export const documento = (nome: string, descricao: string) => `title: ${nome} | text: ${nome} ${descricao}`;
export const consulta = (texto: string) => `task: search result | query: ${texto}`;

export function vetorValido(vetor: number[]): boolean {
  return vetor.length === dimensoes && vetor.every(Number.isFinite) &&
    Number.isFinite(Math.hypot(...vetor)) && Math.hypot(...vetor) > 0;
}
