import type { ConexaoSql } from '../../src/database/tipos.ts';
import { buscarServico, salvarServico } from '../../src/database/catalogo-repository.ts';
import { migrar } from '../../src/database/migrations.ts';

export const servicoTeste = {
  id: 's1', nome: 'Pintura', descricao: 'Parede interna', precoCentavos: 1001,
  codigoUnidade: 'm²', aceitaFracoes: true, gratuito: false,
} as const;

export async function verificarCatalogo(db: ConexaoSql) {
  await migrar(db);
  await migrar(db);
  await salvarServico(db, servicoTeste);
  const salvo = await buscarServico(db, servicoTeste.id);
  if (salvo?.precoCentavos !== 1001 || !salvo.aceitaFracoes) throw new Error('Serviço não persistido.');
  await salvarServico(db, { ...servicoTeste, precoCentavos: 1200 });
  if ((await buscarServico(db, servicoTeste.id))?.precoCentavos !== 1200) throw new Error('Alteração não persistida.');
}
