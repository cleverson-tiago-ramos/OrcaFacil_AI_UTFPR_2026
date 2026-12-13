import type { ConexaoSql } from '../../src/database/tipos.ts';
import { listarServicos } from '../../src/database/catalogo-repository.ts';
import { gravarOrcamento, obterDetalhe } from '../../src/database/orcamento-repository.ts';
import { lerPainel, listarHistorico } from '../../src/database/consultas-orcamento.ts';
import { criarConfirmacao } from '../../src/domain/orcamento/confirmacao.ts';
import { iniciarItemManual } from '../../src/domain/orcamento/item-manual.ts';
import { cadastrarServicosAceite } from './aceite-tres-servicos.ts';

// Somente em banco temporário. Não há dependência de endpoint ou credencial.
export async function prepararGestao(db: ConexaoSql) {
  await cadastrarServicosAceite(db);
  const catalogo = await listarServicos(db);
  const itens = ['pintura', 'tomada', 'piso'].map((id, i) => {
    const servico = catalogo.find(s => s.id === id);
    if (!servico) throw new Error('Catálogo de ensaio incompleto.');
    return { ...iniciarItemManual('item-' + i, servico), quantidade: ['2,5', '3', '10'][i] };
  });
  const dialogo = criarConfirmacao('manual').abrir(itens);
  if (dialogo?.totalCentavos !== 84750) throw new Error('Erro na revisão manual.');
  const manual = await dialogo.aceitar(async () => 'manual-84750', dados => gravarOrcamento(db, dados));
  if (!manual) throw new Error('Confirmação não registrada.');
  await gravarOrcamento(db, { ...manual, origem: 'inteligente', id: 'inteligente-84750' });
}

export async function conferirGestao(db: ConexaoSql) {
  const painel = await lerPainel(db);
  const busca = await listarHistorico(db, { origem: 'manual', texto: 'instalacao' });
  const salvo = await obterDetalhe(db, 'manual-84750');
  if (!salvo || salvo.itens.length !== 3 || salvo.totalCentavos !== 84750 ||
      painel.quantidadeOrcamentos !== 2 || painel.valorOrcado !== 169500 || painel.quantidadeServicos !== 3 ||
      busca.length !== 1 || busca[0].id !== salvo.id) throw new Error('Divergência entre detalhe, busca e painel.');
  const linhas = Array.from({ length: 40 }, (_, i) => ({
    ...iniciarItemManual('p' + i, { ...salvo.itens[0].snapshot, nome: 'Pintura de parede ' + (i + 1) }),
    quantidade: '2,5',
  }));
  const dialogo = criarConfirmacao('manual').abrir(linhas);
  await dialogo?.aceitar(async () => 'teste-multipagina', dados => gravarOrcamento(db, dados));
  const longo = await obterDetalhe(db, 'teste-multipagina');
  if (longo?.totalCentavos !== 250000) throw new Error('Falha no orçamento longo.');
  return { salvo, longo };
}
