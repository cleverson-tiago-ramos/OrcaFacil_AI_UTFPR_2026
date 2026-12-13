export type Candidato = { ref: string; escore: number };
export type Parametros = { piso: number; limiar: number; margem: number };
export type Correspondencia = { estado: 'inequivoca' | 'ambigua' | 'inexistente'; candidatos: string[] };

export function classificar(ranking: Candidato[], calibracao: Parametros | null): Correspondencia {
  const relevantes = ranking.filter(c => c.escore >= (calibracao?.piso ?? 0.05)).slice(0, 3);
  if (!relevantes.length) return { estado: 'inexistente', candidatos: [] };
  const [primeiro, segundo] = ranking;
  if (calibracao && primeiro.escore >= calibracao.limiar &&
      (!segundo || (primeiro.escore > segundo.escore && primeiro.escore - segundo.escore >= calibracao.margem))) {
    return { estado: 'inequivoca', candidatos: [primeiro.ref] };
  }
  return { estado: 'ambigua', candidatos: relevantes.map(c => c.ref) };
}
