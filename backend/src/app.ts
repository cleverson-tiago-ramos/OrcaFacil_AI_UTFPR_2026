import express from 'express';

export function criarAplicacao() {
  const app = express();
  app.disable('x-powered-by');
  return app;
}
