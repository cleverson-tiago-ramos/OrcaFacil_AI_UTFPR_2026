import type { Ocorrencia } from '../../services/interpretacoes-schema.ts';
import type { Servico } from './catalogo.ts';
import { associar, criarItem } from './revisao.ts';
import { capturarServico } from './service-snapshot.ts';

export function associarOcorrencias(ocorrencias: Ocorrencia[], referencias: Map<string, Servico>, atual: Servico[]) {
  const vigentes = new Map(atual.map(s => [s.id, s]));
  return ocorrencias.map(o => {
    const candidatos = o.correspondencia.candidatos.flatMap(ref => {
      const anterior = referencias.get(ref);
      if (!anterior) return [];
      const atual = vigentes.get(anterior.id);
      return atual && atual.nome === anterior.nome && atual.descricao === anterior.descricao ? [atual] : [];
    });
    const item = criarItem(o, candidatos.map(c => c.id));
    return o.correspondencia.estado === 'inequivoca' && candidatos.length === 1
      ? associar(item, capturarServico(candidatos[0])) : item;
  });
}
