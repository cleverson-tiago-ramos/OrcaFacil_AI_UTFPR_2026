import { randomUUID } from 'node:crypto';
import express, { type ErrorRequestHandler } from 'express';
import { entradaSchema } from '../validation/interpretacoes.ts';
import { criarLimites } from './limites.ts';
import { criarInterpretador, FalhaInterpretacao } from '../services/interpretar-orcamento.ts';

type Interpretar = ReturnType<typeof criarInterpretador>;

export function rotaInterpretacoes(
  interpretar: Interpretar,
  limite = criarLimites(),
  registrar: (evento: object) => void = evento => console.info(JSON.stringify(evento)),
) {
  const rota = express.Router();

  rota.post('/', (req, res, next) => {
    res.locals.requisicaoId = randomUUID();
    res.locals.inicio = Date.now();
    if (!req.is('application/json')) return next(new FalhaInterpretacao(415, 'FORMATO_NAO_SUPORTADO'));
    next();
  }, express.json({ limit: 128 * 1024 }), async (req, res) => {
    const entrada = entradaSchema.safeParse(req.body);
    if (!entrada.success) throw new FalhaInterpretacao(400, 'ENTRADA_INVALIDA');
    const liberar = limite(req.ip ?? 'local');
    if (!liberar) throw new FalhaInterpretacao(429, 'LIMITE_DE_REQUISICOES');
    const controlador = new AbortController();
    const fechar = () => { controlador.abort(); };
    res.once('close', fechar);
    try {
      const resposta = await interpretar(entrada.data, res.locals.requisicaoId, controlador.signal);
      if (!controlador.signal.aborted) res.json(resposta);
      registrar({ requisicaoId: resposta.requisicaoId, codigo: 'OK', etapa: 'interpretacao', duracaoMs: Date.now() - res.locals.inicio });
    } finally {
      res.off('close', fechar);
      liberar();
    }
  });

  const tratarErro: ErrorRequestHandler = (erro: unknown, _req, res, _next) => {
    const tipo = typeof erro === 'object' && erro !== null && 'type' in erro ? erro.type : null;
    const falha = erro instanceof FalhaInterpretacao ? erro :
      tipo === 'entity.too.large' ? new FalhaInterpretacao(413, 'LIMITE_DE_CORPO') :
      tipo === 'entity.parse.failed' ? new FalhaInterpretacao(400, 'ENTRADA_INVALIDA') :
      new FalhaInterpretacao(500, 'ERRO_INTERNO');
    const requisicaoId = res.locals.requisicaoId ?? randomUUID();
    registrar({ requisicaoId, codigo: falha.codigo, etapa: 'interpretacao', duracaoMs: Date.now() - (res.locals.inicio ?? Date.now()) });
    if (!res.destroyed) res.status(falha.status).json({ requisicaoId, erro: { codigo: falha.codigo } });
  };
  rota.use(tratarErro);
  return rota;
}
