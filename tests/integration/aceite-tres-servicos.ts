import type { ConexaoSql } from '../../src/database/tipos.ts';
import { listarServicos, salvarServico } from '../../src/database/catalogo-repository.ts';
import { migrar } from '../../src/database/migrations.ts';
import { gravarOrcamento } from '../../src/database/orcamento-repository.ts';
import { associarOcorrencias } from '../../src/domain/orcamento/associar-ocorrencias.ts';
import { lerPreco, type Servico } from '../../src/domain/orcamento/catalogo.ts';
import { prepararConfirmacao } from '../../src/domain/orcamento/finalizar.ts';
import { analisarProposta, associar } from '../../src/domain/orcamento/revisao.ts';
import { capturarServico } from '../../src/domain/orcamento/service-snapshot.ts';
import { interpretar } from '../../src/services/interpretacoes-client.ts';

export const pedidoAceite = 'Preciso pintar 2,5 metros quadrados de parede da cozinha, instalar 3 tomadas e colocar 10 metros quadrados de piso.';

export async function cadastrarServicosAceite(db: ConexaoSql) {
  await migrar(db);
  const servicos: Servico[] = [
    { id: 'pintura', nome: 'Pintura de parede', descricao: '', precoCentavos: lerPreco('25,00'), codigoUnidade: 'm²', aceitaFracoes: true, gratuito: false },
    { id: 'tomada', nome: 'Instalação de tomada', descricao: '', precoCentavos: lerPreco('45,00'), codigoUnidade: 'un', aceitaFracoes: false, gratuito: false },
    { id: 'piso', nome: 'Instalação de piso', descricao: '', precoCentavos: lerPreco('65,00'), codigoUnidade: 'm²', aceitaFracoes: true, gratuito: false },
  ];
  for (const servico of servicos) await salvarServico(db, servico);
}

export async function verificarAceiteTresServicos(db: ConexaoSql, url: string) {
  const catalogo = await listarServicos(db);
  if (catalogo.length !== 3) throw new Error('O catálogo deve conter os três serviços após o cadastro.');
  const resultado = await interpretar(pedidoAceite, catalogo, url, new AbortController().signal);
  const itens = associarOcorrencias(resultado.ocorrencias, resultado.referencias, catalogo);
  if (itens.length !== 3 || itens.some(i => i.snapshot) || analisarProposta(itens).podeConfirmar) {
    throw new Error('A proposta inicial deve ter três ocorrências que aguardam seleção manual.');
  }
  const revisados = ['pintura', 'tomada', 'piso'].map((id, i) => {
    const servico = catalogo.find(s => s.id === id);
    if (!servico) throw new Error('Serviço fictício não recuperado.');
    return associar(itens[i], capturarServico(servico));
  });
  if (analisarProposta(revisados).estadoConfirmacaoHumana !== 'aguardando') {
    throw new Error('A proposta deve aguardar confirmação explícita.');
  }
  const confirmado = prepararConfirmacao('aceite-84750', revisados, true);
  if (confirmado.totalCentavos !== 84750 ||
      confirmado.itens.map(i => i.subtotalCentavos).join(',') !== '6250,13500,65000') {
    throw new Error('Subtotais ou total divergentes no teste de aceite.');
  }
  await gravarOrcamento(db, { ...confirmado, origem: 'inteligente' });
}

export async function verificarPersistenciaAceite(db: ConexaoSql) {
  const salvo = await db.getFirstAsync<{ total_centavos: number; origem: string }>(
    'SELECT total_centavos, origem FROM orcamentos WHERE id = ?', 'aceite-84750',
  );
  if (salvo?.total_centavos !== 84750) throw new Error('O total confirmado não foi recuperado do SQLite.');
  if (salvo.origem !== 'inteligente') throw new Error('A seleção manual alterou a origem da proposta inteligente.');
  const linhas = await db.getAllAsync<{
    servico_id: string; quantidade: string; unidade: string; preco_centavos: number; subtotal_centavos: number;
  }>('SELECT servico_id, quantidade, unidade, preco_centavos, subtotal_centavos FROM itens_orcamento WHERE orcamento_id = ? ORDER BY ordem', 'aceite-84750');
  const valores = linhas.map(i => [i.servico_id, i.quantidade, i.unidade, i.preco_centavos, i.subtotal_centavos]);
  const esperado = [
    ['pintura', '2.5', 'm²', 2500, 6250],
    ['tomada', '3', 'un', 4500, 13500],
    ['piso', '10', 'm²', 6500, 65000],
  ];
  if (JSON.stringify(valores) !== JSON.stringify(esperado)) throw new Error('Itens divergentes após reabrir o SQLite.');
}
