import { criarAplicacao } from '../app.ts';
import { lerConfiguracao } from '../config/env.ts';
import { criarMock } from '../ia/mock-provider.ts';
import { selecionarCenario } from './mock-fixtures.ts';

const config = lerConfiguracao(process.env, 'mock');
const cenario = selecionarCenario(process.env.MOCK_CENARIO);
criarAplicacao({ provedor: criarMock(cenario), versao: `mock-${cenario}` }).listen(config.PORT, () => {
  console.log(`Backend SIMULADO na porta ${config.PORT} — cenário ${cenario}.`);
});
