import express from 'express';
import type { Provedor } from '../ia/provider.ts';
import { criarInterpretador } from '../services/interpretar-orcamento.ts';
import type { Parametros } from '../services/correspondencias.ts';
import { health } from './health.ts';
import { rotaInterpretacoes } from './interpretacoes.ts';

export function criarAplicacao(opcoes?: {
  provedor: Provedor; versao: string; calibracao?: Parametros | null; prazos?: number[];
  registrar?: (evento: object) => void;
}) {
  const app = express();
  app.disable('x-powered-by');
  app.get('/health', health);
  if (opcoes) {
    const interpretar = criarInterpretador(opcoes.provedor, opcoes.versao, opcoes.calibracao ?? null, opcoes.prazos);
    app.use('/v1/orcamentos/interpretacoes', rotaInterpretacoes(interpretar, undefined, opcoes.registrar));
  }
  return app;
}
