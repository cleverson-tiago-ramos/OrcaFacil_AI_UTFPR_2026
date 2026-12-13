import { prepararGestao, conferirGestao } from '../../tests/integration/gestao-nativa';
import { gerarPdf } from '@/services/pdf/emissao';
import { arquivoPdf } from '@/services/pdf/arquivo';
import type { Pdf } from '@/services/pdf/controle';
import { deleteDatabaseAsync } from 'expo-sqlite';
import { abrirConexao } from '@/database/connection';
import { criarV1 } from '@/database/migrations';
import { obterDetalhe } from '@/database/orcamento-repository';
import { verificarGravacaoOrigem } from '../../tests/integration/gravacao-origem.test';
import { verificarMigracao } from '../../tests/integration/migracao-v2.test';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, ScrollView } from 'react-native';
import { Botao } from '@/components/orcamento/controles';
import { ThemedText } from '@/components/themed-text';
import { enderecoApi } from '@/services/endereco-api';
import { cadastrarServicosAceite, verificarAceiteTresServicos, verificarPersistenciaAceite } from '../../tests/integration/aceite-tres-servicos';
import { verificarFluxoMock } from '../../tests/integration/confirmacao.test';
import { verificarCatalogo } from '../../tests/integration/sqlite-catalogo.test';
import { verificarOrcamento } from '../../tests/integration/sqlite-orcamento.test';

async function verificarV2(nome: string) {
  const db = await abrirConexao(nome);
  try {
    await verificarMigracao(db, criarV1 + `
      INSERT INTO servicos VALUES ('x', 'Teste', '', 'un', 0, 0, 2500);
      INSERT INTO orcamentos VALUES ('v1', '2026-12-12T12:00:00Z', 2000);
      INSERT INTO itens_orcamento VALUES
        ('v1', 'a', 0, '1', 2000, 0, NULL, 'x', 'Teste anterior', '', 'un', 0, 0, 2000, '[]');
    `);
    await verificarGravacaoOrigem(db);
  } finally { await db.closeAsync(); }
  const leitura = await abrirConexao(nome);
  try {
    const legado = await obterDetalhe(leitura, 'v1');
    const manual = await obterDetalhe(leitura, 'origem-manual');
    if (legado?.origem !== 'inteligente' || legado.itens[0].snapshot.precoCentavos !== 2000 ||
        manual?.origem !== 'manual' || manual.totalCentavos !== 1002) throw new Error('Falha ao reabrir os orçamentos.');
  } finally { await leitura.closeAsync(); }
}

export default function TestesSqlite() {
  const [arquivo, setArquivo] = useState<Pdf | null>(null);
  const [resultado, setResultado] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const { executar: automaticamente, mock } = useLocalSearchParams<{ executar?: string; mock?: string }>();
  const iniciou = useRef<string | null>(null);
  const executar = useCallback(async () => {
    setOcupado(true);
    setArquivo(null);
    const nome = `teste-orcafacil-${Date.now()}.db`;
    const saida: string[] = [];
    try {
      if (automaticamente === 'gestao') {
        const db = await abrirConexao(nome);
        try { await prepararGestao(db); }
        finally { await db.closeAsync(); }
        const leitura = await abrirConexao(nome);
        try {
          const { salvo, longo } = await conferirGestao(leitura);
          saida.push('Manual reaberto · R$ 847,50 · 3 itens.');
          saida.push('Busca por instalação sem acento · 1 manual.');
          saida.push('Painel · 2 orçamentos · R$ 1.695,00 · 3 serviços.');
          await gerarPdf(salvo);
          const pdf = await gerarPdf(longo);
          setArquivo(pdf);
          saida.push(`PDF local · 40 itens · ${pdf.paginas} seções · R$ 2.500,00.`);
          saida.push(await arquivoPdf.podeCompartilhar() ? 'Seletor disponível.' : 'Seletor indisponível.');
        } finally { await leitura.closeAsync(); }
      } else if (automaticamente === 'aceite') {
        const cadastro = await abrirConexao(nome);
        try { await cadastrarServicosAceite(cadastro); }
        finally { await cadastro.closeAsync(); }
        saida.push('Cadastro sintético gravado no SQLite.');
        const revisao = await abrirConexao(nome);
        try { await verificarAceiteTresServicos(revisao, enderecoApi); }
        finally { await revisao.closeAsync(); }
        const leitura = await abrirConexao(nome);
        try { await verificarPersistenciaAceite(leitura); }
        finally { await leitura.closeAsync(); }
        saida.push('Banco reaberto após salvar. Três itens, quantidades, unidades, preços e subtotais conferidos.');
        saida.push('Revisão e confirmação verificadas com o backend simulado.');
        saida.push('Total confirmado e persistido: R$ 847,50.');
      } else {
        const baseV2 = 'v2-' + nome;
        try { await verificarV2(baseV2); }
        finally { await deleteDatabaseAsync(baseV2); }
        saida.push('SQLite v1 → v2, FK, origens e reabertura: aprovados.');
        const db = await abrirConexao(nome);
        try {
          await verificarCatalogo(db);
          saida.push('Catálogo e migrações: aprovado.');
          await verificarOrcamento(db);
          saida.push('Snapshots, idempotência e rollback: aprovados.');
          if (mock === '1') {
            await verificarFluxoMock(db, enderecoApi);
            saida.push('REST simulado, revisão humana e orçamento persistido: aprovados.');
          }
        } finally { await db.closeAsync(); }
      }
    } catch (erro) {
      saida.push(erro instanceof Error ? erro.message : 'Falha na suíte SQLite ou no backend simulado.');
    } finally {
      try { await deleteDatabaseAsync(nome); } catch { saida.push('Falha ao remover banco de teste.'); }
      setResultado(saida);
      setOcupado(false);
    }
  }, [automaticamente, mock]);

  useEffect(() => {
    const modo = automaticamente === 'gestao' ? 'gestao' : automaticamente === 'aceite' ? 'aceite' : mock === '1' ? 'mock' : 'sqlite';
    if (__DEV__ && Platform.OS !== 'web' && (automaticamente === 'gestao' || automaticamente === '1' || automaticamente === 'aceite') && iniciou.current !== modo) {
      iniciou.current = modo;
      void executar();
    }
  }, [automaticamente, executar, mock]);

  if (!__DEV__ || Platform.OS === 'web') return <Redirect href="/" />;
  return <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ gap: 16, padding: 20 }}>
    <Botao titulo="Executar suíte nativa" agir={executar} bloqueado={ocupado} />
    {resultado.map(linha => <ThemedText key={linha} accessibilityLiveRegion="polite">{linha}</ThemedText>)}
    {arquivo && <Botao titulo="Testar seletor nativo" agir={() => {
      void arquivoPdf.compartilhar(arquivo.uri).catch(() => setResultado(['Seletor indisponível.']));
    }} />}
  </ScrollView>;
}
