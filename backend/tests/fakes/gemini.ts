import { criarMock } from '../../src/ia/mock-provider.ts';
import type { Provedor } from '../../src/ia/provider.ts';

export function falso(sobrescritas: Partial<Provedor> = {}) {
  const mock = { ...criarMock('completa'), ...sobrescritas };
  const chamadas = { extracao: 0, embeddings: 0 };
  const provedor: Provedor = {
    extrair: (...args) => { chamadas.extracao++; return mock.extrair(...args); },
    incorporar: (...args) => { chamadas.embeddings++; return mock.incorporar(...args); },
  };
  return { provedor, chamadas };
}
